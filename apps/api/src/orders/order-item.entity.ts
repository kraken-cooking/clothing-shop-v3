import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Product } from '../products/product.entity';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  order: Order;

  @ManyToOne(() => Product, { nullable: true, onDelete: 'SET NULL' })
  product: Product | null;

  @Column()
  productId: string;

  @Column()
  title: string;

  @Column()
  sku: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ default: '' })
  color: string;

  @Column({ default: '' })
  size: string;

  @Column('numeric', {
    precision: 12,
    scale: 2,
    transformer: {
      to: (value?: number) => value ?? 0,
      from: (value: string | number) => Number(value),
    },
  })
  unitPrice: number;
}
