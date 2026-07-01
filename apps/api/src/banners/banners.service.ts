import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from '../categories/category.entity';
import {
  normalizePagination,
  paginated,
  PaginationQuery,
} from '../common/pagination';
import { Banner, BannerPlacement } from './banner.entity';

export type BannerInput = {
  title: string;
  placement?: BannerPlacement;
  images?: string[];
  categoryId?: string | null;
  isActive?: boolean;
  priority?: number;
};

type PublicBanner = {
  id: string;
  title: string;
  placement: BannerPlacement;
  images: string[];
  category: {
    id: string;
    slug: string;
    name: string;
    description: string;
  } | null;
};

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(query: PaginationQuery = {}) {
    const { page, limit, search, skip } = normalizePagination(query);
    const builder = this.bannerRepository
      .createQueryBuilder('banner')
      .leftJoinAndSelect('banner.category', 'category')
      .orderBy('banner.priority', 'ASC')
      .addOrderBy('banner.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search) {
      builder.where('banner.title ILIKE :search', {
        search: `%${search}%`,
      });
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(items, total, page, limit);
  }

  async findHomeBanners() {
    const banners = await this.bannerRepository.find({
      where: {
        placement: BannerPlacement.Home,
        isActive: true,
      },
      relations: {
        category: true,
      },
      order: {
        priority: 'ASC',
        createdAt: 'DESC',
      },
    });

    return banners.map((banner) => this.toPublicBanner(banner));
  }

  async findCategoryBanners(category: string) {
    const isUuid = this.isUuid(category);
    const banners = await this.bannerRepository
      .createQueryBuilder('banner')
      .leftJoinAndSelect('banner.category', 'category')
      .where('banner.placement = :placement', {
        placement: BannerPlacement.Category,
      })
      .andWhere('banner.isActive = true')
      .andWhere('category.isActive = true')
      .andWhere(
        isUuid
          ? '(category.id = :category OR category.slug = :category)'
          : 'category.slug = :category',
        { category },
      )
      .orderBy('banner.priority', 'ASC')
      .addOrderBy('banner.createdAt', 'DESC')
      .getMany();

    return banners.map((banner) => this.toPublicBanner(banner));
  }

  async findOne(id: string) {
    const banner = await this.bannerRepository.findOne({
      where: { id },
      relations: {
        category: true,
      },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    return banner;
  }

  async create(input: BannerInput) {
    const placement = input.placement ?? BannerPlacement.Home;
    this.validatePlacement(placement);

    const banner = this.bannerRepository.create({
      title: input.title,
      placement,
      images: input.images ?? [],
      category: await this.loadCategory(input.categoryId),
      isActive: input.isActive ?? true,
      priority: input.priority ?? 0,
    });

    return this.bannerRepository.save(banner);
  }

  async update(id: string, input: Partial<BannerInput>) {
    const banner = await this.findOne(id);

    if (input.title !== undefined) {
      banner.title = input.title;
    }

    if (input.placement !== undefined) {
      this.validatePlacement(input.placement);
      banner.placement = input.placement;
    }

    if (input.images !== undefined) {
      banner.images = input.images;
    }

    if (input.categoryId !== undefined) {
      banner.category = await this.loadCategory(input.categoryId);
    }

    if (input.isActive !== undefined) {
      banner.isActive = input.isActive;
    }

    if (input.priority !== undefined) {
      banner.priority = input.priority;
    }

    return this.bannerRepository.save(banner);
  }

  async remove(id: string) {
    const banner = await this.findOne(id);

    await this.bannerRepository.remove(banner);

    return {
      deleted: true,
    };
  }

  private async loadCategory(categoryId?: string | null) {
    if (!categoryId) {
      return null;
    }

    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    return category;
  }

  private validatePlacement(placement: BannerPlacement) {
    if (!Object.values(BannerPlacement).includes(placement)) {
      throw new BadRequestException('Invalid banner placement');
    }
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }

  private toPublicBanner(banner: Banner): PublicBanner {
    return {
      id: banner.id,
      title: banner.title,
      placement: banner.placement,
      images: banner.images,
      category: banner.category
        ? {
            id: banner.category.id,
            slug: banner.category.slug,
            name: banner.category.name,
            description: banner.category.description,
          }
        : null,
    };
  }
}
