import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PlaylistRepository } from '@/database/repositories';
import { Playlist } from '@/database/entities';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';

@Injectable()
export class PlaylistsService {
  constructor(private playlistRepository: PlaylistRepository) {}

  async getUserPlaylists(userId: string): Promise<Playlist[]> {
    return this.playlistRepository.findByUserId(userId);
  }

  async getPlaylist(id: string, userId: string): Promise<Playlist> {
    const playlist = await this.playlistRepository.findById(id);
    if (!playlist) {
      throw new NotFoundException('Playlist not found');
    }
    if (!playlist.isPublic && playlist.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return playlist;
  }

  async create(userId: string, dto: CreatePlaylistDto): Promise<Playlist> {
    return this.playlistRepository.create({
      userId,
      name: dto.name,
      description: dto.description,
      isPublic: dto.isPublic ?? false,
      spotifyTrackIds: [],
    });
  }

  async update(
    id: string,
    userId: string,
    dto: UpdatePlaylistDto,
  ): Promise<Playlist> {
    const playlist = await this.playlistRepository.findById(id);
    if (!playlist) throw new NotFoundException('Playlist not found');
    if (playlist.userId !== userId) throw new ForbiddenException('Access denied');

    const updated = await this.playlistRepository.update(id, dto);
    if (!updated) throw new NotFoundException('Playlist not found after update');
    return updated;
  }

  async delete(id: string, userId: string): Promise<void> {
    const playlist = await this.playlistRepository.findById(id);
    if (!playlist) throw new NotFoundException('Playlist not found');
    if (playlist.userId !== userId) throw new ForbiddenException('Access denied');

    await this.playlistRepository.delete(id);
  }

  async addTrack(
    id: string,
    userId: string,
    spotifyTrackId: string,
  ): Promise<Playlist> {
    const playlist = await this.playlistRepository.findById(id);
    if (!playlist) throw new NotFoundException('Playlist not found');
    if (playlist.userId !== userId) throw new ForbiddenException('Access denied');

    const updated = await this.playlistRepository.addTrack(id, spotifyTrackId);
    if (!updated) throw new NotFoundException('Playlist not found after update');
    return updated;
  }

  async removeTrack(
    id: string,
    userId: string,
    spotifyTrackId: string,
  ): Promise<Playlist> {
    const playlist = await this.playlistRepository.findById(id);
    if (!playlist) throw new NotFoundException('Playlist not found');
    if (playlist.userId !== userId) throw new ForbiddenException('Access denied');

    const updated = await this.playlistRepository.removeTrack(id, spotifyTrackId);
    if (!updated) throw new NotFoundException('Playlist not found after update');
    return updated;
  }
}
