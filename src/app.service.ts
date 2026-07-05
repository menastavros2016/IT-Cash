import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      status: 'running',
      name: 'IT-Cash Wallet Agent POS System',
      version: '1.0.0',
    };
  }
}
