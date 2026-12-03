import { IsDateString, IsEnum, IsInt, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';
import { ListingType } from '@prisma/client';

export class CreateListingDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsString()
  category: string;

  @IsEnum(ListingType)
  type: ListingType;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsString()
  unit: string;

  @IsInt()
  @Min(0)
  price: number;

  @IsOptional()
  @IsDateString()
  bestBefore?: string;

  @IsString()
  area: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
