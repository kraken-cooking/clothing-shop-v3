import { Injectable } from '@nestjs/common';

import { BannerInput, BannersService } from '../banners/banners.service';
import {
  CategoriesService,
  CategoryInput,
} from '../categories/categories.service';
import {
  CommunityPostInput,
  CommunityService,
} from '../community/community.service';
import type { PaginationQuery } from '../common/pagination';
import {
  CreateOrderInput,
  OrdersService,
  UpdateOrderInput,
} from '../orders/orders.service';
import { ProductInput, ProductsService } from '../products/products.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly bannersService: BannersService,
    private readonly categoriesService: CategoriesService,
    private readonly communityService: CommunityService,
    private readonly ordersService: OrdersService,
    private readonly productsService: ProductsService,
  ) {}

  dashboard() {
    return {
      sales: 1000,
      orders: 25,
    };
  }

  listCategories(query: PaginationQuery) {
    return this.categoriesService.findAll(query);
  }

  getCategory(id: string) {
    return this.categoriesService.findOne(id);
  }

  createCategory(input: CategoryInput) {
    return this.categoriesService.create(input);
  }

  updateCategory(id: string, input: Partial<CategoryInput>) {
    return this.categoriesService.update(id, input);
  }

  removeCategory(id: string) {
    return this.categoriesService.remove(id);
  }

  listBanners(query: PaginationQuery) {
    return this.bannersService.findAll(query);
  }

  getBanner(id: string) {
    return this.bannersService.findOne(id);
  }

  createBanner(input: BannerInput) {
    return this.bannersService.create(input);
  }

  updateBanner(id: string, input: Partial<BannerInput>) {
    return this.bannersService.update(id, input);
  }

  removeBanner(id: string) {
    return this.bannersService.remove(id);
  }

  listCommunityPosts(query: PaginationQuery) {
    return this.communityService.findAll(query);
  }

  getCommunityPost(id: string) {
    return this.communityService.findOne(id);
  }

  createCommunityPost(input: CommunityPostInput) {
    return this.communityService.create(input);
  }

  updateCommunityPost(id: string, input: Partial<CommunityPostInput>) {
    return this.communityService.update(id, input);
  }

  removeCommunityPost(id: string) {
    return this.communityService.remove(id);
  }

  listProducts(query: PaginationQuery) {
    return this.productsService.findAll(query);
  }

  getProduct(id: string) {
    return this.productsService.findOne(id);
  }

  createProduct(input: ProductInput) {
    return this.productsService.create(input);
  }

  updateProduct(id: string, input: Partial<ProductInput>) {
    return this.productsService.update(id, input);
  }

  removeProduct(id: string) {
    return this.productsService.remove(id);
  }

  listOrders(query: PaginationQuery) {
    return this.ordersService.findAll(query);
  }

  getOrder(id: string) {
    return this.ordersService.findOne(id);
  }

  createOrder(input: CreateOrderInput) {
    return this.ordersService.create(input);
  }

  updateOrder(id: string, input: UpdateOrderInput) {
    return this.ordersService.update(id, input);
  }
}
