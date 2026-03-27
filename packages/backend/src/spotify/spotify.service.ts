import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { CacheService } from '@/cache/cache.service';

const TTL = {
  CLIENT_TOKEN: 3000, // 50 min (token expires in 60)
  SEARCH: 300,        // 5 min
  TRACK: 3600,        // 1 hour
  ARTIST: 86400,      // 24 hours
  ALBUM: 86400,       // 24 hours
  NEW_RELEASES: 3600, // 1 hour
  FEATURED: 1800,     // 30 min
  RECOMMENDATIONS: 300,
};

@Injectable()
export class SpotifyService {
  private readonly logger = new Logger(SpotifyService.name);
  private readonly spotifyApi: AxiosInstance;

  constructor(
    private configService: ConfigService,
    private cacheService: CacheService,
  ) {
    this.spotifyApi = axios.create({
      baseURL: 'https://api.spotify.com/v1',
    });
  }

  // ─── Token Management ────────────────────────────────────────────────────────

  private async getClientToken(): Promise<string> {
    const cacheKey = 'spotify:client_token';
    const cached = await this.cacheService.get<string>(cacheKey);
    if (cached) return cached;

    const clientId = this.configService.get<string>('SPOTIFY_CLIENT_ID');
    const clientSecret = this.configService.get<string>('SPOTIFY_CLIENT_SECRET');
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    try {
      const response = await axios.post<{ access_token: string }>(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
          headers: {
            Authorization: `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token } = response.data;
      await this.cacheService.set(cacheKey, access_token, TTL.CLIENT_TOKEN);
      return access_token;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed to get Spotify client token: ${message}`);
      throw new InternalServerErrorException('Failed to authenticate with Spotify');
    }
  }

  private async request<T>(
    path: string,
    params?: Record<string, string | number>,
  ): Promise<T> {
    const token = await this.getClientToken();
    try {
      const response = await this.spotifyApi.get<T>(path, {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Spotify API request failed [${path}]: ${message}`);
      throw new InternalServerErrorException(`Spotify API error: ${message}`);
    }
  }

  // ─── Search ──────────────────────────────────────────────────────────────────

  async search(
    query: string,
    types: string[],
    limit = 20,
    offset = 0,
  ): Promise<unknown> {
    const cacheKey = `spotify:search:${query}:${types.join(',')}:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request('/search', {
      q: query,
      type: types.join(','),
      limit,
      offset,
      market: 'US',
    });

    await this.cacheService.set(cacheKey, result, TTL.SEARCH);
    return result;
  }

  // ─── Tracks ──────────────────────────────────────────────────────────────────

  async getTracks(ids: string[]): Promise<unknown> {
    const limited = ids.slice(0, 50);
    const cacheKey = `spotify:tracks:batch:${limited.join(',')}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request('/tracks', {
      ids: limited.join(','),
      market: 'US',
    });
    await this.cacheService.set(cacheKey, result, TTL.TRACK);
    return result;
  }

  async getTrack(id: string): Promise<unknown> {
    const cacheKey = `spotify:track:${id}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/tracks/${id}`);
    await this.cacheService.set(cacheKey, result, TTL.TRACK);
    return result;
  }

  // ─── Artists ─────────────────────────────────────────────────────────────────

  async getArtist(id: string): Promise<unknown> {
    const cacheKey = `spotify:artist:${id}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/artists/${id}`);
    await this.cacheService.set(cacheKey, result, TTL.ARTIST);
    return result;
  }

  async getArtistTopTracks(id: string, market = 'US'): Promise<unknown> {
    const cacheKey = `spotify:artist:${id}:top-tracks:${market}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/artists/${id}/top-tracks`, { market });
    await this.cacheService.set(cacheKey, result, TTL.TRACK);
    return result;
  }

  async getArtistAlbums(id: string, limit = 20, offset = 0): Promise<unknown> {
    const cacheKey = `spotify:artist:${id}:albums:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/artists/${id}/albums`, {
      limit,
      offset,
      market: 'US',
      include_groups: 'album,single',
    });
    await this.cacheService.set(cacheKey, result, TTL.ALBUM);
    return result;
  }

  // ─── Albums ──────────────────────────────────────────────────────────────────

  async getAlbum(id: string): Promise<unknown> {
    const cacheKey = `spotify:album:${id}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/albums/${id}`);
    await this.cacheService.set(cacheKey, result, TTL.ALBUM);
    return result;
  }

  async getAlbumTracks(id: string, limit = 50, offset = 0): Promise<unknown> {
    const cacheKey = `spotify:album:${id}:tracks:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request(`/albums/${id}/tracks`, { limit, offset });
    await this.cacheService.set(cacheKey, result, TTL.TRACK);
    return result;
  }

  // ─── Browse ──────────────────────────────────────────────────────────────────

  async getNewReleases(limit = 20, offset = 0): Promise<unknown> {
    const cacheKey = `spotify:new-releases:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request('/browse/new-releases', {
      limit,
      offset,
      country: 'US',
    });
    await this.cacheService.set(cacheKey, result, TTL.NEW_RELEASES);
    return result;
  }

  async getFeaturedPlaylists(limit = 20, offset = 0): Promise<unknown> {
    const cacheKey = `spotify:featured-playlists:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request('/browse/featured-playlists', {
      limit,
      offset,
      country: 'US',
    });
    await this.cacheService.set(cacheKey, result, TTL.FEATURED);
    return result;
  }

  async getCategories(limit = 20, offset = 0): Promise<unknown> {
    const cacheKey = `spotify:categories:${limit}:${offset}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const result = await this.request('/browse/categories', {
      limit,
      offset,
      country: 'US',
      locale: 'en_US',
    });
    await this.cacheService.set(cacheKey, result, TTL.FEATURED);
    return result;
  }

  // ─── Recommendations ─────────────────────────────────────────────────────────

  async getRecommendations(
    seedTracks?: string[],
    seedArtists?: string[],
    limit = 20,
  ): Promise<unknown> {
    const cacheKey = `spotify:recs:${seedTracks?.join(',')}:${seedArtists?.join(',')}:${limit}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const params: Record<string, string | number> = { limit };
    if (seedTracks?.length) params['seed_tracks'] = seedTracks.slice(0, 5).join(',');
    if (seedArtists?.length) params['seed_artists'] = seedArtists.slice(0, 5).join(',');

    const result = await this.request('/recommendations', params);
    await this.cacheService.set(cacheKey, result, TTL.RECOMMENDATIONS);
    return result;
  }
}
