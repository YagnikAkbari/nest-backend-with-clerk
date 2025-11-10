import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Mode } from './modes.entity';

@Entity('user_shared_modes')
@Index('idx_user_mode_unique', ['user_id', 'mode_id'], { unique: true })
export class UserSharedMode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  user_id: string;

  @Column({ type: 'bigint' })
  mode_id: number;

  @CreateDateColumn({
    type: 'timestamp without time zone',
  })
  created_at: Date;

  @ManyToOne(() => Mode, (mode) => mode.sharedUsers, {
    onDelete: 'CASCADE',
    lazy: true,
  })
  @JoinColumn({ name: 'mode_id' })
  mode: Promise<Mode>;
}
