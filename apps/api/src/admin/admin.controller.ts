import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminAuthGuard } from '../auth/admin-auth.guard';
import type { BannerInput } from '../banners/banners.service';
import type { CategoryInput } from '../categories/categories.service';
import type { CommunityPostInput } from '../community/community.service';
import type { PaginationQuery } from '../common/pagination';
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
  listCategories(@Query() query: PaginationQuery) {
    return this.adminService.listCategories(query);
  }

  @Get('categories/:id')
  getCategory(@Param('id') id: string) {
    return this.adminService.getCategory(id);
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
  listBanners(@Query() query: PaginationQuery) {
    return this.adminService.listBanners(query);
  }

  @Get('banners/:id')
  getBanner(@Param('id') id: string) {
    return this.adminService.getBanner(id);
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

  @Get('community')
  listCommunityPosts(@Query() query: PaginationQuery) {
    return this.adminService.listCommunityPosts(query);
  }

  @Get('community/:id')
  getCommunityPost(@Param('id') id: string) {
    return this.adminService.getCommunityPost(id);
  }

  @Post('community')
  createCommunityPost(@Body() body: CommunityPostInput) {
    return this.adminService.createCommunityPost(body);
  }

  @Patch('community/:id')
  updateCommunityPost(
    @Param('id') id: string,
    @Body() body: Partial<CommunityPostInput>,
  ) {
    return this.adminService.updateCommunityPost(id, body);
  }

  @Delete('community/:id')
  removeCommunityPost(@Param('id') id: string) {
    return this.adminService.removeCommunityPost(id);
  }

  @Get('products')
  listProducts(@Query() query: PaginationQuery) {
    return this.adminService.listProducts(query);
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.adminService.getProduct(id);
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
  listOrders(@Query() query: PaginationQuery) {
    return this.adminService.listOrders(query);
  }

  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.adminService.getOrder(id);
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
