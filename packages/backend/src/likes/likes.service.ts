import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { LikeRepository } from '@/database/repositories';
import { Like } from '@/database/entities';

@Injectable()
export class LikesService {
  constructor(private likeRepository: LikeRepository) {}

  async getLikedTrackIds(userId: string): Promise<string[]> {
    return this.likeRepository.getUserLikedTracks(userId);
  }

  async getLikes(userId: string): Promise<Like[]> {
    return this.likeRepository.findByUserId(userId);
  }

  async isLiked(userId: string, spotifyTrackId: string): Promise<boolean> {
    const like = await this.likeRepository.findByUserIdAndTrackId(
      userId,
      spotifyTrackId,
    );
    return like !== null;
  }

  async like(userId: string, spotifyTrackId: string): Promise<Like> {
    const existing = await this.likeRepository.findByUserIdAndTrackId(
      userId,
      spotifyTrackId,
    );
    if (existing) {
      throw new ConflictException('Track is already liked');
    }
    return this.likeRepository.create({ userId, spotifyTrackId });
  }

  async unlike(userId: string, spotifyTrackId: string): Promise<void> {
    const deleted = await this.likeRepository.deleteByUserIdAndTrackId(
      userId,
      spotifyTrackId,
    );
    if (!deleted) {
      throw new NotFoundException('Like not found');
    }
  }
}
