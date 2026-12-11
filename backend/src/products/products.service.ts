import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { GetProductsDto } from './dto/get-products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(query: GetProductsDto) {
    const { page = 1, limit = 12, search, min_price, max_price, min_rating, sort_by = 'title', order = 'asc' } = query;
    const skip = (page - 1) * limit;

    const qb = this.productRepository.createQueryBuilder('product');

    if (search) {
      qb.andWhere('(LOWER(product.title) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))', {
        search: `%${search}%`,
      });
    }

    if (min_price !== undefined) {
      qb.andWhere('product.price >= :min_price', { min_price });
    }

    if (max_price !== undefined) {
      qb.andWhere('product.price <= :max_price', { max_price });
    }

    if (min_rating !== undefined) {
      qb.andWhere('product.rating >= :min_rating', { min_rating });
    }

        qb.orderBy(`product.${sort_by}`, order.toUpperCase() as 'ASC' | 'DESC');
    qb.skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      meta: {
        total_items: total,
        total_pages: Math.ceil(total / limit),
        current_page: page,
        limit,
      },
    };
  }

  async findOne(id: number) {
    return this.productRepository.findOneBy({ id });
  }

  async remove(id: number) {
    return this.productRepository.delete(id);
  }
}