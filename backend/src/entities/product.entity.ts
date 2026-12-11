import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'float', default: 0 })
  rating: number;

  @Column('text', { array: true, default: '{}' })
  images: string[];

  @Column({ default: 0 })
  stock_quantity: number;

  @CreateDateColumn()
  created_at: Date;
}
