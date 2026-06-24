import { Controller, Get } from '@nestjs/common';

@Controller('api/products')
export class ProductsController {
  @Get()
  findAll() {
    return [
      {
        id: 1,
        name: 'iPhone 17',
      },
      {
        id: 2,
        name: 'MacBook Pro',
      },
    ];
  }
}
