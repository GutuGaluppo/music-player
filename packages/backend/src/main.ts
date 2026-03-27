import * as dotenv from 'dotenv';
import * as path from 'path';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

// Load .env from root directory BEFORE app initialization
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

console.log('📌 Loading .env from:', envPath);
console.log('📌 DATABASE_URL:', process.env.DATABASE_URL?.substring(0, 50) + '...' || 'NOT SET');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe());
  app.enableCors();

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
