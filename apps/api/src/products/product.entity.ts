import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Category } from '../categories/category.entity';

const numericTransformer = {
  to: (value?: number) => value ?? 0,
  from: (value: string | number) => Number(value),
};

@Entity('products')
export class Product {
  @PrimaryColumn()
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  sku: string;

  @ManyToMany(() => Category, (category) => category.products)
  @JoinTable({
    name: 'product_categories',
    joinColumn: { name: 'product_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  categories: Category[];

  @Column('simple-json')
  images: string[];

  @Column({ type: 'text', default: '' })
  description: string;

  @Column('simple-json')
  colors: string[];

  @Column('simple-json')
  sizes: string[];

  @Column('numeric', {
    precision: 12,
    scale: 2,
    transformer: numericTransformer,
  })
  price: number;

  @Column({ type: 'int', default: 0 })
  discountPercent: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
