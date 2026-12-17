import { IsInt, Min } from 'class-validator';

export class AddCartItemDto {
  @IsInt()
  product_id: number;

  @IsInt()
  @Min(1)
  quantity: number;
}