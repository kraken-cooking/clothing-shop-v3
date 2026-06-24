import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { AdminRole, AdminUser } from './admin-user.entity';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminUserService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
  ) {}

  async onApplicationBootstrap() {
    await this.ensureSuperAdminFromEnv();
  }

  findAll() {
    return this.adminUserRepository.find({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // this function will not public to api call, we just using in develop mode
  async create(email: string, password: string, role = AdminRole.Admin) {
    const hashPw = await bcrypt.hash(password, 10);

    const adminUser = this.adminUserRepository.create({
      email,
      password: hashPw,
      role,
    });

    return this.adminUserRepository.save(adminUser);
  }

  private async ensureSuperAdminFromEnv() {
    const email = process.env.SUPER_ADMIN_EMAIL;
    const password = process.env.SUPER_ADMIN_PASSWORD;

    if (!email || !password) {
      return;
    }

    const hashPw = await bcrypt.hash(password, 10);
    const existing = await this.adminUserRepository.findOne({
      where: { email },
    });

    if (existing) {
      existing.password = hashPw;
      existing.role = AdminRole.SuperAdmin;

      await this.adminUserRepository.save(existing);

      return;
    }

    await this.create(email, password, AdminRole.SuperAdmin);
  }
}
