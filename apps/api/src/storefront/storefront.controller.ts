import { Controller, Get } from '@nestjs/common';

import { BannersService } from '../banners/banners.service';
import { CategoriesService } from '../categories/categories.service';
import { ProductsService } from '../products/products.service';

@Controller('api/storefront')
export class StorefrontController {
  constructor(
    private readonly bannersService: BannersService,
    private readonly categoriesService: CategoriesService,
    private readonly productsService: ProductsService,
  ) {}

  @Get('home')
  async home() {
    const [banners, categories, featuredProducts, newArrivals] =
      await Promise.all([
        this.bannersService.findHomeBanners(),
        this.categoriesService.findPublicAll(),
        this.productsService.findPublicFeatured(4),
        this.productsService.findPublicFeatured(8),
      ]);

    return {
      banners,
      categories,
      featuredProducts,
      newArrivals,
    };
  }
}
