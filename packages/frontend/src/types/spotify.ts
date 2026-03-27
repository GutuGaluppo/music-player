/**
 * Raw Spotify API response types (snake_case).
 * These are transformed into ITrack / IArtist / IAlbum before use in the app.
 */

export interface SpotifyImage {
  url: string;
  height?: number;
  width?: number;
}

export interface SpotifyArtistSimple {
  id: string;
  name: string;
  external_urls: { spotify: string };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: SpotifyArtistSimple[];
  album: SpotifyAlbumSimple;
  duration_ms: number;
  popularity: number;
  preview_url: string | null;
  external_urls: { spotify: string };
  track_number: number;
  explicit: boolean;
}

export interface SpotifyAlbumSimple {
  id: string;
  name: string;
  album_type: string;
  artists: SpotifyArtistSimple[];
  images: SpotifyImage[];
  release_date: string;
  total_tracks: number;
  external_urls: { spotify: string };
}

export interface SpotifyAlbum extends SpotifyAlbumSimple {
  tracks: {
    items: SpotifyTrack[];
    total: number;
    next: string | null;
    offset: number;
    limit: number;
  };
  label?: string;
  copyrights?: Array<{ text: string; type: string }>;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  images: SpotifyImage[];
  followers: { total: number };
  genres: string[];
  popularity: number;
  external_urls: { spotify: string };
}

export interface SpotifyPlaylistItem {
  id: string;
  name: string;
  description: string | null;
  images: SpotifyImage[];
  owner: { display_name: string };
  tracks: { total: number };
  external_urls: { spotify: string };
}

export interface SpotifySearchResponse {
  tracks?: { items: SpotifyTrack[]; total: number; next: string | null };
  artists?: { items: SpotifyArtist[]; total: number; next: string | null };
  albums?: { items: SpotifyAlbumSimple[]; total: number; next: string | null };
}

export interface SpotifyNewReleasesResponse {
  albums: {
    items: SpotifyAlbumSimple[];
    total: number;
    next: string | null;
  };
}

export interface SpotifyFeaturedPlaylistsResponse {
  message?: string;
  playlists: {
    items: SpotifyPlaylistItem[];
    total: number;
  };
}

export interface SpotifyTopTracksResponse {
  tracks: SpotifyTrack[];
}

export interface SpotifyArtistAlbumsResponse {
  items: SpotifyAlbumSimple[];
  total: number;
  next: string | null;
}

export interface SpotifyBatchTracksResponse {
  tracks: (SpotifyTrack | null)[];
}
