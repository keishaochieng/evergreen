import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/current-user.decorator';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { edibleNeedsDate } from './listing-rules';

const VENDOR = { select: { id: true, name: true, area: true } };

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  findAll(q: { type?: string; category?: string; area?: string }) {
    const where: Prisma.ListingWhereInput = { status: 'ACTIVE', quantity: { gt: 0 } };
    if (q.type === 'EDIBLE' || q.type === 'COMPOST') where.type = q.type;
    if (q.category) where.category = { equals: q.category, mode: 'insensitive' };
    if (q.area) where.area = { contains: q.area, mode: 'insensitive' };
    return this.prisma.listing.findMany({ where, include: { vendor: VENDOR }, orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: number) {
    const listing = await this.prisma.listing.findUnique({ where: { id }, include: { vendor: VENDOR } });
    if (!listing || listing.status === 'REMOVED') throw new NotFoundException('Listing not found');
    const stats = await this.prisma.rating.aggregate({
      where: { reservation: { listing: { vendorId: listing.vendorId } } },
      _avg: { stars: true },
      _count: { stars: true },
    });
    const average = stats._avg.stars === null ? null : Math.round(stats._avg.stars * 10) / 10;
    return { ...listing, vendorRating: { average, count: stats._count.stars } };
  }

  mine(user: AuthUser) {
    return this.prisma.listing.findMany({
      where: { vendorId: user.id, status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(user: AuthUser, dto: CreateListingDto) {
    if (!edibleNeedsDate(dto.type, dto.bestBefore)) {
      throw new BadRequestException('Food you can eat needs a best-before date');
    }
    return this.prisma.listing.create({
      data: { ...dto, bestBefore: dto.bestBefore ? new Date(dto.bestBefore) : null, vendorId: user.id },
    });
  }

  async update(id: number, user: AuthUser, dto: UpdateListingDto) {
    const listing = await this.prisma.listing.findUnique({ where: { id } });
    if (!listing || listing.status === 'REMOVED') throw new NotFoundException('Listing not found');
    if (listing.vendorId !== user.id) throw new ForbiddenException('This is not your listing');
    const type = dto.type ?? listing.type;
    const bestBefore = dto.bestBefore ?? listing.bestBefore;
    if (!edibleNeedsDate(type, bestBefore)) {
      throw new BadRequestException('Food you can eat needs a best-before date');
    }
    return this.prisma.listing.update({
      where: { id },
      data: { ...dto, bestBefore: dto.bestBefore ? new Date(dto.bestBefore) : undefined },
    });
  }

  async remove(id: number, user: AuthUser) {
    const listing = await this.prisma.listing.findUnique({ where: { id } });
    if (!listing || listing.status === 'REMOVED') throw new NotFoundException('Listing not found');
    if (user.role !== 'ADMIN' && listing.vendorId !== user.id) {
      throw new ForbiddenException('This is not your listing');
    }
    await this.prisma.listing.update({ where: { id }, data: { status: 'REMOVED' } });
    return { removed: true };
  }
}
