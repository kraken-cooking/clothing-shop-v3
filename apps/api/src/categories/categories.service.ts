import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  normalizePagination,
  paginated,
  PaginationQuery,
} from '../common/pagination';
import { Category } from './category.entity';

export type CategoryInput = {
  name: string;
  slug?: string;
  description?: string;
  isActive?: boolean;
};

type PublicCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
};

type ProductCountRow = {
  productCount?: string | number;
};

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(query: PaginationQuery = {}) {
    const { page, limit, search, skip } = normalizePagination(query);
    const builder = this.categoryRepository
      .createQueryBuilder('category')
      .orderBy('category.name', 'ASC')
      .skip(skip)
      .take(limit);

    if (search) {
      builder.where(
        '(category.name ILIKE :search OR category.slug ILIKE :search OR category.description ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(items, total, page, limit);
  }

  async findPublicAll() {
    const { entities, raw } = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.products', 'product', 'product.isActive = true')
      .addSelect('COUNT(product.id)', 'productCount')
      .where('category.isActive = true')
      .groupBy('category.id')
      .orderBy('category.name', 'ASC')
      .getRawAndEntities<ProductCountRow>();

    return entities.map((category, index) =>
      this.toPublicCategory(category, Number(raw[index]?.productCount) || 0),
    );
  }

  async findPublicOne(slug: string) {
    const { entities, raw } = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.products', 'product', 'product.isActive = true')
      .addSelect('COUNT(product.id)', 'productCount')
      .where('category.isActive = true')
      .andWhere('category.slug = :slug', { slug })
      .groupBy('category.id')
      .getRawAndEntities<ProductCountRow>();

    const category = entities[0];

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.toPublicCategory(category, Number(raw[0]?.productCount) || 0);
  }

  async findOne(id: string) {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(input: CategoryInput) {
    const slug = this.toSlug(input.slug || input.name);
    await this.ensureSlugAvailable(slug);

    const category = this.categoryRepository.create({
      name: input.name,
      slug,
      description: input.description?.trim() ?? '',
      isActive: input.isActive ?? true,
    });

    return this.categoryRepository.save(category);
  }

  async update(id: string, input: Partial<CategoryInput>) {
    const category = await this.findOne(id);

    if (input.name !== undefined) {
      category.name = input.name;
    }

    if (input.slug !== undefined) {
      const slug = this.toSlug(input.slug);
      await this.ensureSlugAvailable(slug, id);
      category.slug = slug;
    }

    if (input.description !== undefined) {
      category.description = input.description.trim();
    }

    if (input.isActive !== undefined) {
      category.isActive = input.isActive;
    }

    return this.categoryRepository.save(category);
  }

  async remove(id: string) {
    const category = await this.findOne(id);

    await this.categoryRepository.remove(category);

    return {
      deleted: true,
    };
  }

  private async ensureSlugAvailable(slug: string, currentId?: string) {
    const existing = await this.categoryRepository.findOne({
      where: { slug },
    });

    if (existing && existing.id !== currentId) {
      throw new ConflictException('Category slug already exists');
    }
  }

  private toSlug(value: string) {
    const slug = value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!slug) {
      throw new BadRequestException('Category slug is required');
    }

    return slug;
  }

  private toPublicCategory(
    category: Category,
    productCount = 0,
  ): PublicCategory {
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      productCount,
    };
  }
}
