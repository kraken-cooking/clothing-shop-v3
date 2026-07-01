import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import {
  normalizePagination,
  paginated,
  PaginationQuery,
} from '../common/pagination';
import { Product } from '../products/product.entity';
import { OrderItem } from './order-item.entity';
import { Order, OrderStatus } from './order.entity';

export type CreateOrderItemInput = {
  productId: string;
  quantity: number;
  color?: string;
  size?: string;
};

export type CreateOrderInput = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  note?: string;
  items: CreateOrderItemInput[];
};

export type UpdateOrderInput = {
  status?: OrderStatus;
  note?: string;
};

type PublicOrderConfirmation = {
  id: string;
  status: OrderStatus;
  totalPrice: number;
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(query: PaginationQuery = {}) {
    const { page, limit, search, skip } = normalizePagination(query);
    const builder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'item')
      .leftJoinAndSelect('item.product', 'product')
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search) {
      builder.where(
        '(order.customerName ILIKE :search OR order.customerPhone ILIKE :search OR order.status::text ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(items, total, page, limit);
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        items: {
          product: true,
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async create(input: CreateOrderInput) {
    this.validateCustomer(input);

    if (!input.items?.length) {
      throw new BadRequestException('Order must include at least one item');
    }

    const productIds = input.items.map((item) => item.productId);
    const products = await this.productRepository.find({
      where: { id: In(productIds) },
    });

    const productsById = new Map(
      products.map((product) => [product.id, product]),
    );
    const orderItems = input.items.map((item) => {
      const product = productsById.get(item.productId);

      if (!product) {
        throw new BadRequestException(
          `Product ${item.productId} was not found`,
        );
      }

      if (item.quantity < 1) {
        throw new BadRequestException('Order item quantity must be at least 1');
      }

      return {
        product,
        productId: product.id,
        title: product.title,
        sku: product.sku,
        quantity: item.quantity,
        color: item.color ?? '',
        size: item.size ?? '',
        unitPrice: this.salePrice(product),
      } satisfies Partial<OrderItem>;
    });

    const totalPrice = orderItems.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );

    const order = this.orderRepository.create({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerAddress: input.customerAddress,
      note: input.note ?? '',
      status: OrderStatus.Pending,
      items: orderItems,
      totalPrice,
    });

    return this.orderRepository.save(order);
  }

  async createPublic(
    input: CreateOrderInput,
  ): Promise<PublicOrderConfirmation> {
    const order = await this.create(input);

    return {
      id: order.id,
      status: order.status,
      totalPrice: order.totalPrice,
    };
  }

  async update(id: string, input: UpdateOrderInput) {
    const order = await this.findOne(id);

    if (input.status !== undefined) {
      this.validateStatus(input.status);
      order.status = input.status;
    }

    if (input.note !== undefined) {
      order.note = input.note;
    }

    return this.orderRepository.save(order);
  }

  private validateCustomer(input: CreateOrderInput) {
    if (!input.customerName?.trim()) {
      throw new BadRequestException('Customer name is required');
    }

    if (!input.customerPhone?.trim()) {
      throw new BadRequestException('Customer phone is required');
    }

    if (!input.customerAddress?.trim()) {
      throw new BadRequestException('Customer address is required');
    }
  }

  private validateStatus(status: OrderStatus) {
    if (!Object.values(OrderStatus).includes(status)) {
      throw new BadRequestException('Invalid order status');
    }
  }

  private salePrice(product: Product) {
    const discountPercent = Math.min(
      Math.max(Math.round(product.discountPercent ?? 0), 0),
      100,
    );

    if (!discountPercent) {
      return product.price;
    }

    return Number((product.price * (1 - discountPercent / 100)).toFixed(2));
  }
}
