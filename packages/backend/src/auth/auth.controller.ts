import { Controller, Get, Post, UseGuards, Res, Req } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { SpotifyGuard, JwtGuard } from '@/common/guards';
import { CurrentUser } from '@/common/decorators';
import { User } from '@/database/entities';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('spotify')
  @UseGuards(SpotifyGuard)
  async spotifyAuth() {
    // Spotify Guard redirects to Spotify login
  }

  @Get('spotify/callback')
  @UseGuards(SpotifyGuard)
  async spotifyCallback(@Req() req: any, @Res() res: Response) {
    const user = req.user as any;
    const tokens = await this.authService.generateTokens(user);

    // Redirect to frontend with tokens
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(
      `${frontendUrl}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`
    );
  }

  @Post('refresh')
  @UseGuards(JwtGuard)
  async refresh(@CurrentUser() user: User) {
    return this.authService.generateTokens(user);
  }

  @Post('logout')
  @UseGuards(JwtGuard)
  async logout() {
    // In a real app, you might invalidate tokens by storing them in a blacklist
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtGuard)
  async getCurrentUser(@CurrentUser() user: User) {
    return {
      id: user.id,
      spotifyId: user.spotifyId,
      email: user.email,
      displayName: user.displayName,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
