import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Category } from '../categories/category.entity';
import {
  normalizePagination,
  paginated,
  PaginationQuery,
  PaginatedResult,
} from '../common/pagination';
import { OrderItem } from '../orders/order-item.entity';
import { OrderStatus } from '../orders/order.entity';
import { Product } from './product.entity';

export type ProductInput = {
  id?: string;
  title: string;
  sku: string;
  categoryIds?: string[];
  images?: string[];
  description?: string;
  colors?: string[];
  sizes?: string[];
  price: number;
  discountPercent?: number;
  stock?: number;
  isActive?: boolean;
};

export type ProductCollection = 'sale' | 'best-seller';

export type PublicProductQuery = PaginationQuery & {
  category?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'reviews';
};

type PublicCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

type PublicProduct = {
  id: string;
  title: string;
  categories: PublicCategory[];
  images: string[];
  description: string;
  colors: string[];
  sizes: string[];
  price: number;
  originalPrice: number;
  discountPercent: number;
  inStock: boolean;
};

export type PublicProductSummary = PublicProduct;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
  ) {}

  async findAll(query: PaginationQuery = {}) {
    const { page, limit, search, skip } = normalizePagination(query);
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .orderBy('product.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search) {
      builder.where(
        '(product.title ILIKE :search OR product.id ILIKE :search OR product.sku ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(items, total, page, limit);
  }

  async findPublicAll(
    query: PublicProductQuery = {},
  ): Promise<PaginatedResult<PublicProductSummary>> {
    const { page, limit, search, skip } = normalizePagination(query);
    const category = query.category?.trim();
    const sort = query.sort ?? 'newest';
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .where('product.isActive = :isActive', { isActive: true })
      .skip(skip)
      .take(limit);

    this.applyPublicSort(builder, sort);

    if (search) {
      builder.andWhere(
        '(product.title ILIKE :search OR product.description ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    if (category) {
      const isUuid = this.isUuid(category);
      builder.andWhere(
        isUuid
          ? '(category.id = :category OR category.slug = :category)'
          : 'category.slug = :category',
        {
          category,
        },
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(
      items.map((product) => this.toPublicProduct(product)),
      total,
      page,
      limit,
    );
  }

  async findPublicCollection(
    collection: ProductCollection,
    query: PublicProductQuery = {},
  ): Promise<PaginatedResult<PublicProductSummary>> {
    if (collection === 'sale') {
      return this.findPublicSale(query);
    }

    if (collection === 'best-seller') {
      return this.findPublicBestSellers(query);
    }

    throw new BadRequestException('Invalid product collection');
  }

  async findPublicFeatured(limit = 8): Promise<PublicProductSummary[]> {
    const products = await this.productRepository.find({
      where: {
        isActive: true,
      },
      relations: {
        categories: true,
      },
      order: {
        createdAt: 'DESC',
      },
      take: Math.min(Math.max(limit, 1), 24),
    });

    return products.map((product) => this.toPublicProduct(product));
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: {
        categories: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findPublicOne(id: string) {
    const product = await this.productRepository.findOne({
      where: {
        id,
        isActive: true,
      },
      relations: {
        categories: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.toPublicProduct(product);
  }

  async create(input: ProductInput) {
    const id = this.toReadableId(input.id || input.title);
    await this.ensureIdAvailable(id);
    await this.ensureSkuAvailable(input.sku);

    const product = this.productRepository.create({
      id,
      title: input.title,
      sku: input.sku,
      images: input.images ?? [],
      description: input.description ?? '',
      colors: input.colors ?? [],
      sizes: input.sizes ?? [],
      price: input.price,
      discountPercent: this.normalizeDiscount(input.discountPercent),
      stock: input.stock ?? 0,
      isActive: input.isActive ?? true,
      categories: await this.loadCategories(input.categoryIds ?? []),
    });

    return this.productRepository.save(product);
  }

  async update(id: string, input: Partial<ProductInput>) {
    const product = await this.findOne(id);

    if (input.title !== undefined) {
      product.title = input.title;
    }

    if (input.sku !== undefined) {
      await this.ensureSkuAvailable(input.sku, id);
      product.sku = input.sku;
    }

    if (input.categoryIds !== undefined) {
      product.categories = await this.loadCategories(input.categoryIds);
    }

    if (input.images !== undefined) {
      product.images = input.images;
    }

    if (input.description !== undefined) {
      product.description = input.description;
    }

    if (input.colors !== undefined) {
      product.colors = input.colors;
    }

    if (input.sizes !== undefined) {
      product.sizes = input.sizes;
    }

    if (input.price !== undefined) {
      product.price = input.price;
    }

    if (input.discountPercent !== undefined) {
      product.discountPercent = this.normalizeDiscount(input.discountPercent);
    }

    if (input.stock !== undefined) {
      product.stock = input.stock;
    }

    if (input.isActive !== undefined) {
      product.isActive = input.isActive;
    }

    return this.productRepository.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    await this.productRepository.remove(product);

    return {
      deleted: true,
    };
  }

  private async loadCategories(categoryIds: string[]) {
    if (!categoryIds.length) {
      return [];
    }

    const categories = await this.categoryRepository.find({
      where: { id: In(categoryIds) },
    });

    if (categories.length !== categoryIds.length) {
      throw new BadRequestException('One or more categories were not found');
    }

    return categories;
  }

  private async ensureIdAvailable(id: string) {
    const existing = await this.productRepository.findOne({
      where: { id },
    });

    if (existing) {
      throw new ConflictException('Product id already exists');
    }
  }

  private async ensureSkuAvailable(sku: string, currentId?: string) {
    const existing = await this.productRepository.findOne({
      where: { sku },
    });

    if (existing && existing.id !== currentId) {
      throw new ConflictException('Product sku already exists');
    }
  }

  private toReadableId(value: string) {
    const id = value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!id) {
      throw new BadRequestException('Product id is required');
    }

    return id;
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }

  private async findPublicSale(
    query: PublicProductQuery = {},
  ): Promise<PaginatedResult<PublicProductSummary>> {
    const { page, limit, search, skip } = normalizePagination(query);
    const sort = query.sort ?? 'newest';
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('product.discountPercent > 0')
      .skip(skip)
      .take(limit);

    this.applyPublicSort(builder, sort);

    if (search) {
      builder.andWhere(
        '(product.title ILIKE :search OR product.description ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(
      items.map((product) => this.toPublicProduct(product)),
      total,
      page,
      limit,
    );
  }

  private async findPublicBestSellers(
    query: PublicProductQuery = {},
  ): Promise<PaginatedResult<PublicProductSummary>> {
    const { page, limit, search, skip } = normalizePagination(query);
    const sort = query.sort ?? 'reviews';

    if (sort !== 'reviews') {
      const builder = this.productRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.categories', 'category')
        .where('product.isActive = :isActive', { isActive: true })
        .skip(skip)
        .take(limit);

      this.applyPublicSort(builder, sort);

      if (search) {
        builder.andWhere(
          '(product.title ILIKE :search OR product.description ILIKE :search)',
          {
            search: `%${search}%`,
          },
        );
      }

      const [items, total] = await builder.getManyAndCount();

      return paginated(
        items.map((product) => this.toPublicProduct(product)),
        total,
        page,
        limit,
      );
    }

    const salesRows = await this.orderItemRepository
      .createQueryBuilder('item')
      .innerJoin('item.order', 'order')
      .select('item.productId', 'productId')
      .addSelect('SUM(item.quantity)', 'sold')
      .where('order.status IN (:...statuses)', {
        statuses: [OrderStatus.Confirmed, OrderStatus.Completed],
      })
      .groupBy('item.productId')
      .orderBy('SUM(item.quantity)', 'DESC')
      .getRawMany<{ productId: string; sold: string }>();

    const productIds = salesRows.map((row) => row.productId);

    if (!productIds.length) {
      return this.findPublicAll({ ...query, sort: 'newest' });
    }

    const products = await this.productRepository.find({
      where: {
        id: In(productIds),
        isActive: true,
      },
      relations: {
        categories: true,
      },
    });
    const productById = new Map(
      products
        .filter((product) => {
          if (!search) {
            return true;
          }

          const normalizedSearch = search.toLowerCase();

          return (
            product.title.toLowerCase().includes(normalizedSearch) ||
            product.description.toLowerCase().includes(normalizedSearch)
          );
        })
        .map((product) => [product.id, product]),
    );
    const ordered = productIds
      .map((productId) => productById.get(productId))
      .filter((product): product is Product => Boolean(product));
    const items = ordered.slice(skip, skip + limit);

    return paginated(
      items.map((product) => this.toPublicProduct(product)),
      ordered.length,
      page,
      limit,
    );
  }

  private applyPublicSort(
    builder: ReturnType<Repository<Product>['createQueryBuilder']>,
    sort: PublicProductQuery['sort'],
  ) {
    switch (sort) {
      case 'price_asc':
        builder
          .addSelect(
            '(product.price * (1 - product.discountPercent / 100.0))',
            'storefrontPrice',
          )
          .orderBy('storefrontPrice', 'ASC');
        break;
      case 'price_desc':
        builder
          .addSelect(
            '(product.price * (1 - product.discountPercent / 100.0))',
            'storefrontPrice',
          )
          .orderBy('storefrontPrice', 'DESC');
        break;
      case 'reviews':
      case 'newest':
      default:
        builder.orderBy('product.createdAt', 'DESC');
        break;
    }
  }

  private normalizeDiscount(value?: number) {
    if (value === undefined || Number.isNaN(value)) {
      return 0;
    }

    return Math.min(Math.max(Math.round(value), 0), 100);
  }

  private salePrice(product: Product) {
    const discountPercent = this.normalizeDiscount(product.discountPercent);

    if (!discountPercent) {
      return product.price;
    }

    return Number((product.price * (1 - discountPercent / 100)).toFixed(2));
  }

  private toPublicProduct(product: Product): PublicProduct {
    const discountPercent = this.normalizeDiscount(product.discountPercent);

    return {
      id: product.id,
      title: product.title,
      categories: (product.categories ?? [])
        .filter((category) => category.isActive)
        .map((category) => ({
          id: category.id,
          slug: category.slug,
          name: category.name,
          description: category.description,
        })),
      images: product.images,
      description: product.description,
      colors: product.colors,
      sizes: product.sizes,
      price: this.salePrice(product),
      originalPrice: product.price,
      discountPercent,
      inStock: product.stock > 0,
    };
  }
}
