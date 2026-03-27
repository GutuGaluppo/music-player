import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Relation,
} from 'typeorm';
import { User } from './user.entity';

@Entity('likes')
export class Like {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  spotifyTrackId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.likes, { onDelete: 'CASCADE' })
  user!: Relation<User>;

  @Column()
  userId!: string;
}
