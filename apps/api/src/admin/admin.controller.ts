import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { AdminAuthGuard } from '../auth/admin-auth.guard';
import type { BannerInput } from '../banners/banners.service';
import type { CategoryInput } from '../categories/categories.service';
import type {
  CreateOrderInput,
  UpdateOrderInput,
} from '../orders/orders.service';
import type { ProductInput } from '../products/products.service';
import { AdminService } from './admin.service';

@Controller('api/admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  dashboard() {
    return this.adminService.dashboard();
  }

  @Get('categories')
  listCategories() {
    return this.adminService.listCategories();
  }

  @Post('categories')
  createCategory(@Body() body: CategoryInput) {
    return this.adminService.createCategory(body);
  }

  @Patch('categories/:id')
  updateCategory(
    @Param('id') id: string,
    @Body() body: Partial<CategoryInput>,
  ) {
    return this.adminService.updateCategory(id, body);
  }

  @Delete('categories/:id')
  removeCategory(@Param('id') id: string) {
    return this.adminService.removeCategory(id);
  }

  @Get('banners')
  listBanners() {
    return this.adminService.listBanners();
  }

  @Post('banners')
  createBanner(@Body() body: BannerInput) {
    return this.adminService.createBanner(body);
  }

  @Patch('banners/:id')
  updateBanner(@Param('id') id: string, @Body() body: Partial<BannerInput>) {
    return this.adminService.updateBanner(id, body);
  }

  @Delete('banners/:id')
  removeBanner(@Param('id') id: string) {
    return this.adminService.removeBanner(id);
  }

  @Get('products')
  listProducts() {
    return this.adminService.listProducts();
  }

  @Post('products')
  createProduct(@Body() body: ProductInput) {
    return this.adminService.createProduct(body);
  }

  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() body: Partial<ProductInput>) {
    return this.adminService.updateProduct(id, body);
  }

  @Delete('products/:id')
  removeProduct(@Param('id') id: string) {
    return this.adminService.removeProduct(id);
  }

  @Get('orders')
  listOrders() {
    return this.adminService.listOrders();
  }

  @Post('orders')
  createOrder(@Body() body: CreateOrderInput) {
    return this.adminService.createOrder(body);
  }

  @Patch('orders/:id')
  updateOrder(@Param('id') id: string, @Body() body: UpdateOrderInput) {
    return this.adminService.updateOrder(id, body);
  }
}
