import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window === 'undefined') return config;

  try {
    const raw = localStorage.getItem('spotify-auth');
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { accessToken?: string } };
      const token = parsed?.state?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // silently ignore parse errors
  }

  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const isAxiosError =
      typeof error === 'object' &&
      error !== null &&
      'response' in error &&
      'config' in error;

    if (!isAxiosError) return Promise.reject(error);

    const axiosErr = error as {
      response?: { status?: number };
      config?: { _retry?: boolean };
    };

    if (axiosErr.response?.status === 401 && !axiosErr.config?._retry) {
      try {
        const raw = localStorage.getItem('spotify-auth');
        if (!raw) return Promise.reject(error);

        const parsed = JSON.parse(raw) as {
          state?: { refreshToken?: string };
        };
        const refreshToken = parsed?.state?.refreshToken;
        if (!refreshToken) return Promise.reject(error);

        const { data } = await axios.post<{
          accessToken: string;
          refreshToken: string;
        }>(
          `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'}/auth/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } },
        );

        // Update stored tokens
        const updated = {
          state: {
            ...parsed.state,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          },
        };
        localStorage.setItem('spotify-auth', JSON.stringify(updated));

        if (axiosErr.config) {
          axiosErr.config._retry = true;
        }
      } catch {
        localStorage.removeItem('spotify-auth');
      }
    }

    return Promise.reject(error);
  },
);

export default api;

// Typed helpers
export const spotifyApi = {
  search: (q: string, type = 'track,artist,album', limit = 20, offset = 0) =>
    api.get('/spotify/search', { params: { q, type, limit, offset } }),

  getTracksBatch: (ids: string[]) =>
    api.get('/spotify/tracks/batch', { params: { ids: ids.join(',') } }),

  getTrack: (id: string) => api.get(`/spotify/tracks/${id}`),

  getArtist: (id: string) => api.get(`/spotify/artists/${id}`),

  getArtistTopTracks: (id: string) =>
    api.get(`/spotify/artists/${id}/top-tracks`),

  getArtistAlbums: (id: string, limit = 20, offset = 0) =>
    api.get(`/spotify/artists/${id}/albums`, { params: { limit, offset } }),

  getAlbum: (id: string) => api.get(`/spotify/albums/${id}`),

  getAlbumTracks: (id: string, limit = 50, offset = 0) =>
    api.get(`/spotify/albums/${id}/tracks`, { params: { limit, offset } }),

  getNewReleases: (limit = 20, offset = 0) =>
    api.get('/spotify/new-releases', { params: { limit, offset } }),

  getFeaturedPlaylists: (limit = 20, offset = 0) =>
    api.get('/spotify/featured-playlists', { params: { limit, offset } }),

  getCategories: (limit = 20, offset = 0) =>
    api.get('/spotify/categories', { params: { limit, offset } }),

  getRecommendations: (
    seedTracks?: string,
    seedArtists?: string,
    limit = 20,
  ) =>
    api.get('/spotify/recommendations', {
      params: { seedTracks, seedArtists, limit },
    }),
};

export const likesApi = {
  getLikedTrackIds: () => api.get<string[]>('/likes'),
  isLiked: (trackId: string) =>
    api.get<{ liked: boolean }>(`/likes/${trackId}`),
  like: (trackId: string) => api.post(`/likes/${trackId}`),
  unlike: (trackId: string) => api.delete(`/likes/${trackId}`),
};

export const playlistsApi = {
  getPlaylists: () => api.get('/playlists'),
  getPlaylist: (id: string) => api.get(`/playlists/${id}`),
  create: (name: string, description?: string, isPublic = false) =>
    api.post('/playlists', { name, description, isPublic }),
  update: (
    id: string,
    data: { name?: string; description?: string; isPublic?: boolean },
  ) => api.put(`/playlists/${id}`, data),
  delete: (id: string) => api.delete(`/playlists/${id}`),
  addTrack: (playlistId: string, trackId: string) =>
    api.post(`/playlists/${playlistId}/tracks/${trackId}`),
  removeTrack: (playlistId: string, trackId: string) =>
    api.delete(`/playlists/${playlistId}/tracks/${trackId}`),
};
