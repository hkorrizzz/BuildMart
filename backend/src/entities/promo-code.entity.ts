import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('promo_codes')
export class PromoCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'int' })
  discount_percentage: number;

  @Column({ default: true })
  is_active: boolean;
}
