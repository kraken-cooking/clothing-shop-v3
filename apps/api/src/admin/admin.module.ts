import { Module } from '@nestjs/common';

import { BannersModule } from '../banners/banners.module';
import { CategoriesModule } from '../categories/categories.module';
import { CommunityModule } from '../community/community.module';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    BannersModule,
    CategoriesModule,
    CommunityModule,
    OrdersModule,
    ProductsModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
