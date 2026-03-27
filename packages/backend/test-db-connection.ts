import * as path from 'path';
import * as dotenv from 'dotenv';

// Load .env from root directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { DataSource } from 'typeorm';
import { User } from './src/database/entities/user.entity';
import { Playlist } from './src/database/entities/playlist.entity';
import { Like } from './src/database/entities/like.entity';

async function testDatabaseConnection() {
  console.log('🧪 Testing database connection...\n');
  console.log('📌 DATABASE_URL:', process.env.DATABASE_URL?.substring(0, 50) + '...');

  const AppDataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [User, Playlist, Like],
    synchronize: true,
    logging: true,
  });

  try {
    console.log('📦 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connection successful!\n');

    // Test query
    console.log('🔍 Checking tables...');
    const userRepository = AppDataSource.getRepository(User);
    const playlistRepository = AppDataSource.getRepository(Playlist);
    const likeRepository = AppDataSource.getRepository(Like);

    const userCount = await userRepository.count();
    const playlistCount = await playlistRepository.count();
    const likeCount = await likeRepository.count();

    console.log(`  Users: ${userCount}`);
    console.log(`  Playlists: ${playlistCount}`);
    console.log(`  Likes: ${likeCount}\n`);

    // Check schema
    console.log('📋 Database schema info:');
    const tables = await AppDataSource.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    tables.forEach((t: any) => console.log(`  ✓ ${t.table_name}`));

    console.log('\n✨ All checks passed! Database is ready.\n');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database connection failed:');
    console.error((error as Error).message);
    console.error('\n📋 Full error:', error);
    console.error('\n⚠️  Make sure:');
    console.error('  1. PostgreSQL is running on localhost:5432');
    console.error('  2. DATABASE_URL is correct in .env');
    console.error('  3. Docker containers are up: docker compose up -d\n');
    process.exit(1);
  }
}

testDatabaseConnection();
