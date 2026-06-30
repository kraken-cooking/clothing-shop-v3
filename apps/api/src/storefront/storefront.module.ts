import { Module } from '@nestjs/common';

import { BannersModule } from '../banners/banners.module';
import { CategoriesModule } from '../categories/categories.module';
import { ProductsModule } from '../products/products.module';
import { StorefrontController } from './storefront.controller';

@Module({
  imports: [BannersModule, CategoriesModule, ProductsModule],
  controllers: [StorefrontController],
})
export class StorefrontModule {}
