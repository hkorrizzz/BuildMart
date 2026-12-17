import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { GetProductsDto } from './dto/get-products.dto';
import { CacheService } from '../cache/cache.service';
import { NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly cacheService: CacheService,
  ) {}

  async findAll(query: GetProductsDto) {
    const cachePayload = {
      page: query.page ?? 1,
      limit: query.limit ?? 12,
      search: query.search ?? null,
      min_price: query.min_price ?? null,
      max_price: query.max_price ?? null,
      min_rating: query.min_rating ?? null,
      sort_by: query.sort_by ?? 'title',
      order: query.order ?? 'asc',
    };

    const cached = await this.cacheService.get<any>('products', cachePayload);
    if (cached) return cached;

    const { page = 1, limit = 12, search, min_price, max_price, min_rating, sort_by = 'title', order = 'asc' } = query;
    const skip = (page - 1) * limit;

    const qb = this.productRepository.createQueryBuilder('product');

    if (search) {
      qb.andWhere('(LOWER(product.title) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))', {
        search: '%' + search + '%',
      });
    }
    if (min_price !== undefined) qb.andWhere('product.price >= :min_price', { min_price });
    if (max_price !== undefined) qb.andWhere('product.price <= :max_price', { max_price });
    if (min_rating !== undefined) qb.andWhere('product.rating >= :min_rating', { min_rating });

    qb.orderBy('product.' + sort_by, order.toUpperCase() as 'ASC' | 'DESC');
    qb.skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();

    const result = {
      items,
      meta: {
        total_items: total,
        total_pages: Math.ceil(total / limit),
        current_page: page,
        limit,
      },
    };

    await this.cacheService.set('products', cachePayload, result, 60);
    return result;
  }

  async findOne(id: number) {
    return this.productRepository.findOneBy({ id });
  }

  async remove(id: number) {
    const result = await this.productRepository.delete(id);
    await this.cacheService.invalidatePrefix('products');
    return result;
  }

    async create(dto: CreateProductDto) {
    const product = this.productRepository.create({
      title: dto.title,
      description: dto.description,
      price: dto.price,
      rating: dto.rating ?? 0,
      images: dto.images ?? [],
      stock_quantity: dto.stock_quantity ?? 0,
      category: dto.category ?? '',
      features: dto.features ?? {},
      specifications: dto.specifications ?? [],
      related_product_ids: dto.related_product_ids ?? [],
    });
    const saved = await this.productRepository.save(product);
    await this.cacheService.invalidatePrefix('products');
    return saved;
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found');
    Object.assign(product, dto);
    const saved = await this.productRepository.save(product);
    await this.cacheService.invalidatePrefix('products');
    return saved;
  }
}