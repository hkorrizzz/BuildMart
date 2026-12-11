import { DataSource } from 'typeorm';
import { User } from './entities/user.entity';
import { Product } from './entities/product.entity';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { PromoCode } from './entities/promo-code.entity';

export default new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5433,
  username: 'shop_user',
  password: 'shop_password',
  database: 'shop_db',
  entities: [User, Product, Cart, CartItem, PromoCode],
  migrations: ['src/migrations/*.ts'],
});
