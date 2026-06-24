import { Injectable } from '@nestjs/common';

import { BannerInput, BannersService } from '../banners/banners.service';
import {
  CategoriesService,
  CategoryInput,
} from '../categories/categories.service';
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
    private readonly ordersService: OrdersService,
    private readonly productsService: ProductsService,
  ) {}

  dashboard() {
    return {
      sales: 1000,
      orders: 25,
    };
  }

  listCategories() {
    return this.categoriesService.findAll();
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

  listBanners() {
    return this.bannersService.findAll();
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

  listProducts() {
    return this.productsService.findAll();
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

  listOrders() {
    return this.ordersService.findAll();
  }

  createOrder(input: CreateOrderInput) {
    return this.ordersService.create(input);
  }

  updateOrder(id: string, input: UpdateOrderInput) {
    return this.ordersService.update(id, input);
  }
}
