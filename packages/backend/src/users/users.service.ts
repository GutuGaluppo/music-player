import { Injectable } from '@nestjs/common';
import { User } from '@/database/entities';
import { UserRepository } from '@/database/repositories';

@Injectable()
export class UserService {
  constructor(private userRepository: UserRepository) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async findBySpotifyId(spotifyId: string): Promise<User | null> {
    return this.userRepository.findBySpotifyId(spotifyId);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async createOrUpdate(userData: Partial<User>): Promise<User> {
    // Check if user exists by Spotify ID
    if (userData.spotifyId) {
      const existingUser = await this.userRepository.findBySpotifyId(userData.spotifyId);
      if (existingUser) {
        // Update existing user with new data
        const updatedUser = await this.userRepository.update(existingUser.id, userData);
        return updatedUser ?? existingUser;
      }
    }

    // Create new user
    return this.userRepository.create(userData);
  }

  async updateProfile(
    id: string,
    displayName: string,
    profileImage?: string
  ): Promise<User | null> {
    return this.userRepository.update(id, {
      displayName,
      ...(profileImage && { profileImage }),
    });
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.findAll();
  }
}
