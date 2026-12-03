import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles, RolesGuard } from '../common/roles.guard';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { CreateRatingDto } from './dto/create-rating.dto';

@Controller('reservations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservationsController {
  constructor(private reservations: ReservationsService) {}

  @Post()
  @Roles('BUYER')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReservationDto) {
    return this.reservations.create(user, dto);
  }

  @Get('mine')
  @Roles('BUYER')
  mine(@CurrentUser() user: AuthUser) {
    return this.reservations.mine(user);
  }

  @Get('incoming')
  @Roles('VENDOR')
  incoming(@CurrentUser() user: AuthUser) {
    return this.reservations.incoming(user);
  }

  @Patch(':id')
  @Roles('BUYER', 'VENDOR')
  update(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser, @Body() dto: UpdateReservationDto) {
    return this.reservations.update(id, user, dto);
  }

  @Post(':id/rating')
  @Roles('BUYER')
  rate(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser, @Body() dto: CreateRatingDto) {
    return this.reservations.rate(id, user, dto);
  }
}
