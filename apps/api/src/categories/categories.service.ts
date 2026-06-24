import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category, CategoryType } from './category.entity';

export type CategoryInput = {
  name: string;
  slug?: string;
  type: CategoryType;
  isActive?: boolean;
};

type PublicCategory = {
  id: string;
  slug: string;
  name: string;
  type: CategoryType;
};

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  findAll() {
    return this.categoryRepository.find({
      order: {
        type: 'ASC',
        name: 'ASC',
      },
    });
  }

  async findPublicAll() {
    const categories = await this.categoryRepository.find({
      where: {
        isActive: true,
      },
      order: {
        type: 'ASC',
        name: 'ASC',
      },
    });

    return categories.map((category) => this.toPublicCategory(category));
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
    this.validateType(input.type);

    const slug = this.toSlug(input.slug || input.name);
    await this.ensureSlugAvailable(slug);

    const category = this.categoryRepository.create({
      name: input.name,
      slug,
      type: input.type,
      isActive: input.isActive ?? true,
    });

    return this.categoryRepository.save(category);
  }

  async update(id: string, input: Partial<CategoryInput>) {
    const category = await this.findOne(id);

    if (input.type) {
      this.validateType(input.type);
      category.type = input.type;
    }

    if (input.name !== undefined) {
      category.name = input.name;
    }

    if (input.slug !== undefined) {
      const slug = this.toSlug(input.slug);
      await this.ensureSlugAvailable(slug, id);
      category.slug = slug;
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

  private validateType(type: CategoryType) {
    if (!Object.values(CategoryType).includes(type)) {
      throw new BadRequestException('Invalid category type');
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

  private toPublicCategory(category: Category): PublicCategory {
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      type: category.type,
    };
  }
}
