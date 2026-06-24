import { Body, Controller, Get } from '@nestjs/common';
import { AdminUserService } from './admin-user.service';

@Controller('admin-user')
export class AdminUserController {
  constructor(private readonly adminUserService: AdminUserService) {}

  @Get()
  findAll() {
    return this.adminUserService.findAll();
  }

  // @Post()
  // create(@Body() body: { email: string; password: string }) {
  //   return this.adminUserService.create(body.email, body.password);
  // }
}
