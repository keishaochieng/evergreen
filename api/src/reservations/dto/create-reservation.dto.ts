import { IsInt, Min } from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  listingId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}
