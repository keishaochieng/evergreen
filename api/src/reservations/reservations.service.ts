import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/current-user.decorator';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { CreateRatingDto } from './dto/create-rating.dto';
import { Actor, canMove } from './reservation-rules';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreateReservationDto) {
    const listing = await this.prisma.listing.findUnique({ where: { id: dto.listingId } });
    if (!listing || listing.status !== 'ACTIVE') throw new NotFoundException('Listing not found');
    return this.prisma.$transaction(async (tx) => {
      // One step: only take stock if enough is left, so two buyers cannot both get the last items.
      const taken = await tx.listing.updateMany({
        where: { id: dto.listingId, status: 'ACTIVE', quantity: { gte: dto.quantity } },
        data: { quantity: { decrement: dto.quantity } },
      });
      if (taken.count === 0) throw new ConflictException('Not enough left');
      return tx.reservation.create({
        data: { listingId: dto.listingId, buyerId: user.id, quantity: dto.quantity },
      });
    });
  }

  mine(user: AuthUser) {
    return this.prisma.reservation.findMany({
      where: { buyerId: user.id },
      include: {
        listing: { include: { vendor: { select: { id: true, name: true, phone: true, area: true } } } },
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  incoming(user: AuthUser) {
    return this.prisma.reservation.findMany({
      where: { listing: { vendorId: user.id } },
      include: {
        listing: { select: { id: true, title: true, unit: true } },
        buyer: { select: { id: true, name: true, phone: true } },
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: number, user: AuthUser, dto: UpdateReservationDto) {
    const reservation = await this.prisma.reservation.findUnique({ where: { id }, include: { listing: true } });
    if (!reservation) throw new NotFoundException('Reservation not found');

    let actor: Actor;
    if (user.role === 'BUYER' && reservation.buyerId === user.id) actor = 'BUYER';
    else if (user.role === 'VENDOR' && reservation.listing.vendorId === user.id) actor = 'VENDOR';
    else throw new ForbiddenException('This is not your reservation');

    if (!canMove(actor, reservation.status, dto.status)) {
      throw new BadRequestException('Cannot change from ' + reservation.status + ' to ' + dto.status);
    }

    if (dto.status === 'CANCELLED') {
      // Cancelling puts the stock back on the listing.
      return this.prisma.$transaction(async (tx) => {
        await tx.listing.update({
          where: { id: reservation.listingId },
          data: { quantity: { increment: reservation.quantity } },
        });
        return tx.reservation.update({ where: { id }, data: { status: 'CANCELLED' } });
      });
    }
    return this.prisma.reservation.update({ where: { id }, data: { status: dto.status } });
  }

  async rate(id: number, user: AuthUser, dto: CreateRatingDto) {
    const reservation = await this.prisma.reservation.findUnique({ where: { id }, include: { rating: true } });
    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.buyerId !== user.id) throw new ForbiddenException('This is not your reservation');
    if (reservation.status !== 'COLLECTED') throw new BadRequestException('You can rate after pickup');
    if (reservation.rating) throw new ConflictException('You already rated this pickup');
    return this.prisma.rating.create({
      data: { reservationId: id, stars: dto.stars, comment: dto.comment },
    });
  }
}
