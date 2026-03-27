/**
 * Backend shared types and domain interfaces
 */

// Common domain types
export interface IUser {
  id: string;
  spotifyId: string;
  email: string;
  displayName: string;
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlaylist {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  spotifyTrackIds: string[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILike {
  id: string;
  spotifyTrackId: string;
  userId: string;
  createdAt: Date;
}

export interface ITrack {
  id: string;
  name: string;
  artists: Array<{ id: string; name: string }>;
  album: { id: string; name: string; images: Array<{ url: string }> };
  durationMs: number;
  popularity: number;
  previewUrl?: string;
  externalUrls: { spotify: string };
}

export interface IArtist {
  id: string;
  name: string;
  images: Array<{ url: string; height?: number; width?: number }>;
  followers: { total: number };
  genres: string[];
  externalUrls: { spotify: string };
}

export interface IAlbum {
  id: string;
  name: string;
  artists: IArtist[];
  images: Array<{ url: string; height?: number; width?: number }>;
  releaseDate: string;
  totalTracks: number;
  externalUrls: { spotify: string };
}

// API Response DTOs
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: IUser;
}

export interface SearchResponse {
  tracks?: ITrack[];
  artists?: IArtist[];
  albums?: IAlbum[];
}

// Backend DTOs for request/response
export interface CreatePlaylistDto {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdatePlaylistDto {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface AddTrackToPlaylistDto {
  spotifyTrackId: string;
}

export interface CreateLikeDto {
  spotifyTrackId: string;
}
