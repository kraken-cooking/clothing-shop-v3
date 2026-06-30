import { Controller, Get, Param, Query } from '@nestjs/common';

import type { PublicProductQuery } from './products.service';
import { ProductsService } from './products.service';

@Controller('api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Query() query: PublicProductQuery) {
    return this.productsService.findPublicAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findPublicOne(id);
  }
}
