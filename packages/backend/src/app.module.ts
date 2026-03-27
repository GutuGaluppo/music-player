import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { CacheModule } from './cache/cache.module';
import { SpotifyModule } from './spotify/spotify.module';
import { LikesModule } from './likes/likes.module';
import { PlaylistsModule } from './playlists/playlists.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Look for .env in the package dir first, then fall back to monorepo root
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    CacheModule,
    AuthModule,
    SpotifyModule,
    LikesModule,
    PlaylistsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
