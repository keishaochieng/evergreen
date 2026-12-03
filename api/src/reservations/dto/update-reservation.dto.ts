import { IsIn } from 'class-validator';

export class UpdateReservationDto {
  @IsIn(['CONFIRMED', 'COLLECTED', 'CANCELLED'])
  status: 'CONFIRMED' | 'COLLECTED' | 'CANCELLED';
}
