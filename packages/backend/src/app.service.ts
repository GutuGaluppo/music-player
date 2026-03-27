import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Spotify Clone Backend - Phase 1 Setup';
  }
}
