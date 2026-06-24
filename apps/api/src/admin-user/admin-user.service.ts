import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { AdminUser } from './admin-user.entity';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminUserService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
  ) {}

  findAll() {
    return this.adminUserRepository.find();
  }

  // this function will not public to api call, we just using in develop mode
  async create(email: string, password: string) {
    const hashPw = await bcrypt.hash(password, 10);

    const adminUser = this.adminUserRepository.create({
      email,
      password: hashPw,
    });

    return this.adminUserRepository.save(adminUser);
  }
}
