import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PlaylistsService } from './playlists.service';
import { JwtGuard } from '@/common/guards';
import { CurrentUser } from '@/common/decorators';
import { User } from '@/database/entities';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';

@Controller('playlists')
@UseGuards(JwtGuard)
export class PlaylistsController {
  constructor(private readonly playlistsService: PlaylistsService) {}

  // GET /playlists — user's playlists
  @Get()
  async getUserPlaylists(@CurrentUser() user: User) {
    return this.playlistsService.getUserPlaylists(user.id);
  }

  // GET /playlists/:id
  @Get(':id')
  async getPlaylist(@CurrentUser() user: User, @Param('id') id: string) {
    return this.playlistsService.getPlaylist(id, user.id);
  }

  // POST /playlists
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser() user: User, @Body() dto: CreatePlaylistDto) {
    return this.playlistsService.create(user.id, dto);
  }

  // PUT /playlists/:id
  @Put(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdatePlaylistDto,
  ) {
    return this.playlistsService.update(id, user.id, dto);
  }

  // DELETE /playlists/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@CurrentUser() user: User, @Param('id') id: string) {
    await this.playlistsService.delete(id, user.id);
  }

  // POST /playlists/:id/tracks
  @Post(':id/tracks/:trackId')
  @HttpCode(HttpStatus.OK)
  async addTrack(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Param('trackId') trackId: string,
  ) {
    return this.playlistsService.addTrack(id, user.id, trackId);
  }

  // DELETE /playlists/:id/tracks/:trackId
  @Delete(':id/tracks/:trackId')
  @HttpCode(HttpStatus.OK)
  async removeTrack(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Param('trackId') trackId: string,
  ) {
    return this.playlistsService.removeTrack(id, user.id, trackId);
  }
}
