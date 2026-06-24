import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
  dashboard() {
    return {
      sales: 1000,
      orders: 25,
    };
  }
}
