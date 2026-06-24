import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { existsSync } from 'fs';
import { mkdir, readdir, rename, rm } from 'fs/promises';
import { join } from 'path';
import { Repository } from 'typeorm';

import { Banner } from '../banners/banner.entity';
import { Product } from '../products/product.entity';

export type UploadedFileInfo = {
  hashId: string;
  name: string;
  extension: string;
  url: string;
  size: number;
  mimetype: string;
};

@Injectable()
export class UploadsService {
  private readonly publicDir = join(process.cwd(), 'public');
  private readonly uploadsDir = join(this.publicDir, 'uploads');
  private readonly archivedDir = join(this.publicDir, 'archived');

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
  ) {}

  fileUploaded(file: Express.Multer.File): UploadedFileInfo {
    const extension = file.filename.split('.').pop() || '';
    const hashId = file.filename.replace(`.${extension}`, '');

    return {
      hashId,
      name: file.filename,
      extension,
      url: `/uploads/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  async cleanupUnusedFiles() {
    await this.ensureDirectories();

    const usedFiles = await this.getUsedFileNames();
    const uploadedFiles = await this.safeReadDir(this.uploadsDir);
    const archivedFiles = await this.safeReadDir(this.archivedDir);
    const archived: string[] = [];
    const removed: string[] = [];

    for (const file of uploadedFiles) {
      if (usedFiles.has(file)) {
        continue;
      }

      await rename(join(this.uploadsDir, file), join(this.archivedDir, file));
      archived.push(file);
    }

    for (const file of archivedFiles) {
      if (usedFiles.has(file)) {
        await rename(join(this.archivedDir, file), join(this.uploadsDir, file));
        continue;
      }

      await rm(join(this.archivedDir, file));
      removed.push(file);
    }

    return {
      archived,
      removed,
    };
  }

  private async getUsedFileNames() {
    const products = await this.productRepository.find();
    const banners = await this.bannerRepository.find();
    const usedFiles = new Set<string>();

    for (const product of products) {
      this.collectFileNames(product.images, usedFiles);
      this.collectFileNames([product.description], usedFiles);
    }

    for (const banner of banners) {
      this.collectFileNames(banner.images, usedFiles);
    }

    return usedFiles;
  }

  private collectFileNames(values: string[], usedFiles: Set<string>) {
    for (const value of values) {
      const matches = value.matchAll(/\/uploads\/([a-zA-Z0-9._-]+)/g);

      for (const match of matches) {
        usedFiles.add(match[1]);
      }
    }
  }

  private async ensureDirectories() {
    await mkdir(this.uploadsDir, { recursive: true });
    await mkdir(this.archivedDir, { recursive: true });
  }

  private async safeReadDir(path: string) {
    if (!existsSync(path)) {
      return [];
    }

    return readdir(path);
  }
}
