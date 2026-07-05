import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import {
  normalizePagination,
  paginated,
  PaginationQuery,
} from '../common/pagination';
import { CommunityPost, CommunityPostType } from './community-post.entity';

export type CommunityPostInput = {
  title: string;
  body: string;
  type?: CommunityPostType;
  isActive?: boolean;
  priority?: number;
};

export type CommunityQuery = PaginationQuery & {
  type?: CommunityPostType | string;
};

export type PublicCommunityPost = {
  id: string;
  title: string;
  body: string;
  type: CommunityPostType;
  publishedAt: string;
};

@Injectable()
export class CommunityService {
  constructor(
    @InjectRepository(CommunityPost)
    private readonly communityRepository: Repository<CommunityPost>,
  ) {}

  async findAll(query: PaginationQuery = {}) {
    const { page, limit, search, skip } = normalizePagination(query);
    const builder = this.communityRepository
      .createQueryBuilder('post')
      .orderBy('post.priority', 'ASC')
      .addOrderBy('post.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search) {
      builder.where(
        new Brackets((whereBuilder) => {
          whereBuilder
            .where('post.title ILIKE :search', { search: `%${search}%` })
            .orWhere('post.body ILIKE :search', { search: `%${search}%` });
        }),
      );
    }

    const [items, total] = await builder.getManyAndCount();

    return paginated(items, total, page, limit);
  }

  async findPublic(query: CommunityQuery = {}) {
    const { type, search } = query;
    const builder = this.communityRepository
      .createQueryBuilder('post')
      .where('post.isActive = true')
      .orderBy('post.priority', 'ASC')
      .addOrderBy('post.createdAt', 'DESC');

    if (type) {
      const postType = this.parseType(type);
      builder.andWhere('post.type = :type', { type: postType });
    }

    if (search?.trim()) {
      builder.andWhere(
        new Brackets((whereBuilder) => {
          whereBuilder
            .where('post.title ILIKE :search', { search: `%${search.trim()}%` })
            .orWhere('post.body ILIKE :search', {
              search: `%${search.trim()}%`,
            });
        }),
      );
    }

    const posts = await builder.getMany();

    return posts.map((post) => this.toPublicPost(post));
  }

  async findOne(id: string) {
    const post = await this.communityRepository.findOne({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Community post not found');
    }

    return post;
  }

  async create(input: CommunityPostInput) {
    const post = this.communityRepository.create({
      title: input.title,
      body: input.body,
      type: this.parseType(input.type ?? CommunityPostType.News),
      isActive: input.isActive ?? true,
      priority: input.priority ?? 0,
    });

    return this.communityRepository.save(post);
  }

  async update(id: string, input: Partial<CommunityPostInput>) {
    const post = await this.findOne(id);

    if (input.title !== undefined) {
      post.title = input.title;
    }

    if (input.body !== undefined) {
      post.body = input.body;
    }

    if (input.type !== undefined) {
      post.type = this.parseType(input.type);
    }

    if (input.isActive !== undefined) {
      post.isActive = input.isActive;
    }

    if (input.priority !== undefined) {
      post.priority = input.priority;
    }

    return this.communityRepository.save(post);
  }

  async remove(id: string) {
    const post = await this.findOne(id);

    await this.communityRepository.remove(post);

    return {
      deleted: true,
    };
  }

  private parseType(type: CommunityPostType | string) {
    if (Object.values(CommunityPostType).includes(type as CommunityPostType)) {
      return type as CommunityPostType;
    }

    throw new BadRequestException('Invalid community post type');
  }

  private toPublicPost(post: CommunityPost): PublicCommunityPost {
    return {
      id: post.id,
      title: post.title,
      body: post.body,
      type: post.type,
      publishedAt: post.createdAt.toISOString(),
    };
  }
}
