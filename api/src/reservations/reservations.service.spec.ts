import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReservationsService } from './reservations.service';

function setup() {
  const tx = {
    listing: { updateMany: jest.fn(), update: jest.fn() },
    reservation: { create: jest.fn(), update: jest.fn() },
  };
  const prisma: any = {
    listing: { findUnique: jest.fn() },
    reservation: { findUnique: jest.fn(), update: jest.fn() },
    rating: { create: jest.fn() },
    $transaction: jest.fn((callback: any) => callback(tx)),
  };
  return { tx, prisma, service: new ReservationsService(prisma) };
}

const buyer = { id: 5, role: 'BUYER' };
const vendor = { id: 9, role: 'VENDOR' };

describe('ReservationsService.create (stock check)', () => {
  it('takes the stock and creates the reservation when enough is left', async () => {
    const { prisma, tx, service } = setup();
    prisma.listing.findUnique.mockResolvedValue({ id: 1, status: 'ACTIVE' });
    tx.listing.updateMany.mockResolvedValue({ count: 1 });
    tx.reservation.create.mockResolvedValue({ id: 7 });

    const result = await service.create(buyer, { listingId: 1, quantity: 2 });

    expect(tx.listing.updateMany).toHaveBeenCalledWith({
      where: { id: 1, status: 'ACTIVE', quantity: { gte: 2 } },
      data: { quantity: { decrement: 2 } },
    });
    expect(result).toEqual({ id: 7 });
  });

  it('refuses with 409 when not enough is left, and creates nothing', async () => {
    const { prisma, tx, service } = setup();
    prisma.listing.findUnique.mockResolvedValue({ id: 1, status: 'ACTIVE' });
    tx.listing.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.create(buyer, { listingId: 1, quantity: 99 })).rejects.toThrow(ConflictException);
    expect(tx.reservation.create).not.toHaveBeenCalled();
  });

  it('refuses a listing that does not exist or was removed', async () => {
    const { prisma, service } = setup();
    prisma.listing.findUnique.mockResolvedValue(null);
    await expect(service.create(buyer, { listingId: 1, quantity: 1 })).rejects.toThrow(NotFoundException);
    prisma.listing.findUnique.mockResolvedValue({ id: 1, status: 'REMOVED' });
    await expect(service.create(buyer, { listingId: 1, quantity: 1 })).rejects.toThrow(NotFoundException);
  });
});

describe('ReservationsService.update (status changes)', () => {
  const pending = { id: 3, buyerId: 5, listingId: 1, quantity: 2, status: 'PENDING', listing: { vendorId: 9 } };

  it('puts the stock back when a buyer cancels', async () => {
    const { prisma, tx, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue(pending);
    tx.reservation.update.mockResolvedValue({ id: 3, status: 'CANCELLED' });

    const result = await service.update(3, buyer, { status: 'CANCELLED' });

    expect(tx.listing.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { quantity: { increment: 2 } } });
    expect(result.status).toBe('CANCELLED');
  });

  it('does not let a different buyer change it', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue(pending);
    await expect(service.update(3, { id: 6, role: 'BUYER' }, { status: 'CANCELLED' })).rejects.toThrow(ForbiddenException);
  });

  it('does not let a vendor jump straight to collected', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue(pending);
    await expect(service.update(3, vendor, { status: 'COLLECTED' })).rejects.toThrow(BadRequestException);
  });

  it('lets the listing owner confirm', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue(pending);
    prisma.reservation.update.mockResolvedValue({ id: 3, status: 'CONFIRMED' });
    const result = await service.update(3, vendor, { status: 'CONFIRMED' });
    expect(result.status).toBe('CONFIRMED');
  });
});

describe('ReservationsService.rate', () => {
  it('only allows a rating after pickup', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue({ id: 3, buyerId: 5, status: 'CONFIRMED', rating: null });
    await expect(service.rate(3, buyer, { stars: 5 })).rejects.toThrow(BadRequestException);
  });

  it('allows only one rating per reservation', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue({ id: 3, buyerId: 5, status: 'COLLECTED', rating: { id: 1 } });
    await expect(service.rate(3, buyer, { stars: 4 })).rejects.toThrow(ConflictException);
  });

  it('saves a rating for a collected reservation', async () => {
    const { prisma, service } = setup();
    prisma.reservation.findUnique.mockResolvedValue({ id: 3, buyerId: 5, status: 'COLLECTED', rating: null });
    prisma.rating.create.mockResolvedValue({ id: 1, stars: 5 });
    const result = await service.rate(3, buyer, { stars: 5, comment: 'Fresh' });
    expect(result.stars).toBe(5);
  });
});
