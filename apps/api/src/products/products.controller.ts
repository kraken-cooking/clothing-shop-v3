import { Controller, Get, Param } from '@nestjs/common';

import { ProductsService } from './products.service';

@Controller('api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findPublicAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findPublicOne(id);
  }
}
