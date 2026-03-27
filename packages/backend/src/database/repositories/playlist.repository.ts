import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Playlist } from '../entities';

@Injectable()
export class PlaylistRepository {
  constructor(
    @InjectRepository(Playlist)
    private repository: Repository<Playlist>
  ) {}

  async create(data: Partial<Playlist>): Promise<Playlist> {
    const playlist = this.repository.create(data);
    return this.repository.save(playlist);
  }

  async findById(id: string): Promise<Playlist | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<Playlist[]> {
    return this.repository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, data: Partial<Playlist>): Promise<Playlist | null> {
    await this.repository.update(id, data);
    return this.repository.findOne({ where: { id } });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async addTrack(id: string, spotifyTrackId: string): Promise<Playlist | null> {
    const playlist = await this.repository.findOne({ where: { id } });
    if (playlist) {
      if (!playlist.spotifyTrackIds.includes(spotifyTrackId)) {
        playlist.spotifyTrackIds.push(spotifyTrackId);
        await this.repository.save(playlist);
      }
    }
    return playlist;
  }

  async removeTrack(id: string, spotifyTrackId: string): Promise<Playlist | null> {
    const playlist = await this.repository.findOne({ where: { id } });
    if (playlist) {
      playlist.spotifyTrackIds = playlist.spotifyTrackIds.filter(
        (trackId) => trackId !== spotifyTrackId
      );
      await this.repository.save(playlist);
    }
    return playlist;
  }
}
