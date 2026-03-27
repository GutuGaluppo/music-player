import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Like } from '@/database/entities';
import { LikeRepository } from '@/database/repositories';
import { LikesService } from './likes.service';
import { LikesController } from './likes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Like])],
  providers: [LikesService, LikeRepository],
  controllers: [LikesController],
  exports: [LikesService],
})
export class LikesModule {}
