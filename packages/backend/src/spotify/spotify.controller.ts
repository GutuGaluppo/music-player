import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SpotifyService } from './spotify.service';
import { JwtGuard } from '@/common/guards';
import { SearchDto, PaginationDto, RecommendationsDto } from './dto/search.dto';

@Controller('spotify')
@UseGuards(JwtGuard)
export class SpotifyController {
  constructor(private readonly spotifyService: SpotifyService) {}

  // ─── Search ────────────────────────────────────────────────────────────────
  // GET /spotify/search?q=radiohead&type=track,artist&limit=20&offset=0
  @Get('search')
  async search(@Query() dto: SearchDto) {
    return this.spotifyService.search(dto.q, dto.type, dto.limit, dto.offset);
  }

  // ─── Tracks ────────────────────────────────────────────────────────────────
  // GET /spotify/tracks/batch?ids=id1,id2,...  (must be declared before :id)
  @Get('tracks/batch')
  async getTracks(@Query('ids') ids: string) {
    const idList = ids ? ids.split(',').filter(Boolean) : [];
    return this.spotifyService.getTracks(idList);
  }

  // GET /spotify/tracks/:id
  @Get('tracks/:id')
  async getTrack(@Param('id') id: string) {
    return this.spotifyService.getTrack(id);
  }

  // ─── Artists ───────────────────────────────────────────────────────────────
  // GET /spotify/artists/:id
  @Get('artists/:id')
  async getArtist(@Param('id') id: string) {
    return this.spotifyService.getArtist(id);
  }

  // GET /spotify/artists/:id/top-tracks
  @Get('artists/:id/top-tracks')
  async getArtistTopTracks(@Param('id') id: string) {
    return this.spotifyService.getArtistTopTracks(id);
  }

  // GET /spotify/artists/:id/albums?limit=20&offset=0
  @Get('artists/:id/albums')
  async getArtistAlbums(@Param('id') id: string, @Query() dto: PaginationDto) {
    return this.spotifyService.getArtistAlbums(id, dto.limit, dto.offset);
  }

  // ─── Albums ────────────────────────────────────────────────────────────────
  // GET /spotify/albums/:id
  @Get('albums/:id')
  async getAlbum(@Param('id') id: string) {
    return this.spotifyService.getAlbum(id);
  }

  // GET /spotify/albums/:id/tracks?limit=50&offset=0
  @Get('albums/:id/tracks')
  async getAlbumTracks(@Param('id') id: string, @Query() dto: PaginationDto) {
    return this.spotifyService.getAlbumTracks(id, dto.limit, dto.offset);
  }

  // ─── Browse ────────────────────────────────────────────────────────────────
  // GET /spotify/new-releases?limit=20&offset=0
  @Get('new-releases')
  async getNewReleases(@Query() dto: PaginationDto) {
    return this.spotifyService.getNewReleases(dto.limit, dto.offset);
  }

  // GET /spotify/featured-playlists?limit=20&offset=0
  @Get('featured-playlists')
  async getFeaturedPlaylists(@Query() dto: PaginationDto) {
    return this.spotifyService.getFeaturedPlaylists(dto.limit, dto.offset);
  }

  // GET /spotify/categories?limit=20&offset=0
  @Get('categories')
  async getCategories(@Query() dto: PaginationDto) {
    return this.spotifyService.getCategories(dto.limit, dto.offset);
  }

  // ─── Recommendations ───────────────────────────────────────────────────────
  // GET /spotify/recommendations?seedTracks=id1,id2&seedArtists=id3&limit=20
  @Get('recommendations')
  async getRecommendations(@Query() dto: RecommendationsDto) {
    return this.spotifyService.getRecommendations(
      dto.seedTracks,
      dto.seedArtists,
      dto.limit,
    );
  }
}
