import { Body, Controller, Post } from '@nestjs/common';

import type { CreateOrderInput } from './orders.service';
import { OrdersService } from './orders.service';

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() body: CreateOrderInput) {
    return this.ordersService.createPublic(body);
  }
}
