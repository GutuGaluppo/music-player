import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-spotify';
import { UserService } from '@/users/users.service';

@Injectable()
export class SpotifyStrategy extends PassportStrategy(Strategy, 'spotify') {
  constructor(
    configService: ConfigService,
    private userService: UserService
  ) {
    super({
      clientID: configService.get<string>('SPOTIFY_CLIENT_ID'),
      clientSecret: configService.get<string>('SPOTIFY_CLIENT_SECRET'),
      callbackURL: configService.get<string>('SPOTIFY_CALLBACK_URL'),
      scope: [
        'user-read-private',
        'user-read-email',
        'playlist-read-private',
        'playlist-read-collaborative',
      ],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback
  ): Promise<void> {
    try {
      const user = await this.userService.createOrUpdate({
        spotifyId: profile.id,
        email: profile.emails?.[0]?.value || '',
        displayName: profile.displayName || profile.username || 'Spotify User',
        profileImage: profile.photos?.[0]?.value,
      });

      // Attach tokens to user object for later use
      (user as any).spotifyAccessToken = accessToken;
      (user as any).spotifyRefreshToken = refreshToken;

      done(null, user);
    } catch (err) {
      done(err as Error);
    }
  }
}
