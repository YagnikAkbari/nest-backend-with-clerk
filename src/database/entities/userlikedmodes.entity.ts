import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  Index,
} from 'typeorm';
import { Mode } from './modes.entity';

@Entity('user_liked_modes')
@Unique(['user_id', 'mode_id'])
export class UserLikedMode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  user_id: string;

  @Column()
  @Index()
  mode_id: number;

  @ManyToOne(() => Mode, (mode) => mode.likedBy, {
    onDelete: 'CASCADE',
    lazy: true,
  })
  @JoinColumn({ name: 'mode_id' })
  mode: Promise<Mode>;

  @CreateDateColumn({ type: 'timestamp without time zone' })
  created_at: Date;
}
