import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from '../entities';

@Injectable()
export class LikeRepository {
  constructor(
    @InjectRepository(Like)
    private repository: Repository<Like>
  ) {}

  async create(data: Partial<Like>): Promise<Like> {
    const like = this.repository.create(data);
    return this.repository.save(like);
  }

  async findById(id: string): Promise<Like | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserIdAndTrackId(userId: string, spotifyTrackId: string): Promise<Like | null> {
    return this.repository.findOne({
      where: { userId, spotifyTrackId },
    });
  }

  async findByUserId(userId: string): Promise<Like[]> {
    return this.repository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async deleteByUserIdAndTrackId(userId: string, spotifyTrackId: string): Promise<boolean> {
    const result = await this.repository.delete({ userId, spotifyTrackId });
    return (result.affected ?? 0) > 0;
  }

  async getUserLikedTracks(userId: string): Promise<string[]> {
    const likes = await this.repository.find({
      where: { userId },
      select: ['spotifyTrackId'],
    });
    return likes.map((like) => like.spotifyTrackId);
  }
}
