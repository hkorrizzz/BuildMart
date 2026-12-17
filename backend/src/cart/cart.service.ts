import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';
import { PromoCode } from '../entities/promo-code.entity';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly itemRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(PromoCode) private readonly promoRepo: Repository<PromoCode>,
  ) {}

  async getOrCreateCart(userId: number): Promise<Cart> {
    let cart = await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: { items: { product: true } },
    });
    if (!cart) {
      cart = this.cartRepo.create({ user: { id: userId } as any });
      cart = await this.cartRepo.save(cart);
      cart.items = [];
    }
    return cart;
  }

  async getCart(userId: number) {
    const cart = await this.getOrCreateCart(userId);
    return this.withTotals(cart);
  }

  async addItem(userId: number, dto: AddCartItemDto) {
    const cart = await this.getOrCreateCart(userId);
    const product = await this.productRepo.findOneBy({ id: dto.product_id });
    if (!product) throw new NotFoundException('Product not found');

    let item = cart.items.find((i) => i.product.id === dto.product_id);
    if (item) {
      item.quantity += dto.quantity;
    } else {
      item = this.itemRepo.create({ cart, product, quantity: dto.quantity });
      cart.items.push(item);
    }
    await this.itemRepo.save(item);
    return this.getCart(userId);
  }

  async updateItem(userId: number, itemId: number, dto: UpdateCartItemDto) {
    const cart = await this.getOrCreateCart(userId);
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundException('Cart item not found');
    item.quantity = dto.quantity;
    await this.itemRepo.save(item);
    return this.getCart(userId);
  }

  async removeItem(userId: number, itemId: number) {
    const cart = await this.getOrCreateCart(userId);
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundException('Cart item not found');
    await this.itemRepo.remove(item);
    return this.getCart(userId);
  }

  async applyPromo(userId: number, code: string) {
    const promo = await this.promoRepo.findOneBy({ code, is_active: true });
    if (!promo) throw new BadRequestException('Invalid or inactive promo code');
    const cart = await this.getOrCreateCart(userId);
    const result = this.withTotals(cart, promo.discount_percentage);
    return { ...result, promo_code: promo.code, discount_percentage: promo.discount_percentage };
  }

  private withTotals(cart: Cart, discountPercent = 0) {
    const items = (cart.items || []).map((i) => ({
      id: i.id,
      product: i.product,
      quantity: i.quantity,
      line_total: Number(i.product.price) * i.quantity,
    }));
    const subtotal = items.reduce((s, i) => s + i.line_total, 0);
    const discount = (subtotal * discountPercent) / 100;
    const total = subtotal - discount;
    return {
      cart_id: cart.id,
      items,
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }
}