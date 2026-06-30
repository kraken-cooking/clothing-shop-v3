import { Controller, Get, Param } from '@nestjs/common';

import { BannersService } from './banners.service';

@Controller('api/banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get('home')
  findHomeBanners() {
    return this.bannersService.findHomeBanners();
  }

  @Get('category/:category')
  findCategoryBanners(@Param('category') category: string) {
    return this.bannersService.findCategoryBanners(category);
  }
}
