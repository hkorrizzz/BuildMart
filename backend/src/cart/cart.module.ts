import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';
import { PromoCode } from '../entities/promo-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem, Product, PromoCode])],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}