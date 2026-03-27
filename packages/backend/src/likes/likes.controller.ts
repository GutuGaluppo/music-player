import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LikesService } from './likes.service';
import { JwtGuard } from '@/common/guards';
import { CurrentUser } from '@/common/decorators';
import { User } from '@/database/entities';

@Controller('likes')
@UseGuards(JwtGuard)
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  // GET /likes — returns array of liked spotifyTrackIds
  @Get()
  async getLikedTrackIds(@CurrentUser() user: User) {
    return this.likesService.getLikedTrackIds(user.id);
  }

  // GET /likes/:trackId — check if a specific track is liked
  @Get(':trackId')
  async isLiked(@CurrentUser() user: User, @Param('trackId') trackId: string) {
    const liked = await this.likesService.isLiked(user.id, trackId);
    return { liked };
  }

  // POST /likes/:trackId — like a track
  @Post(':trackId')
  @HttpCode(HttpStatus.CREATED)
  async like(@CurrentUser() user: User, @Param('trackId') trackId: string) {
    return this.likesService.like(user.id, trackId);
  }

  // DELETE /likes/:trackId — unlike a track
  @Delete(':trackId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unlike(@CurrentUser() user: User, @Param('trackId') trackId: string) {
    await this.likesService.unlike(user.id, trackId);
  }
}
