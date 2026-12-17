import { IsString, IsNumber, IsOptional, IsArray, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SpecDto {
  @IsString() label: string;
  @IsString() value: string;
}

export class CreateProductDto {
  @IsString() title: string;
  @IsString() description: string;
  @Type(() => Number) @IsNumber() @Min(0) price: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(5) rating?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) stock_quantity?: number;
  @IsOptional() @IsString() category?: string;
  @IsOptional() features?: Record<string, string>;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => SpecDto) specifications?: SpecDto[];
  @IsOptional() @IsArray() related_product_ids?: number[];
}