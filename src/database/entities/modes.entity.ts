import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { UserSharedMode } from './usersharedmodes.entity';
import { UserLikedMode } from './userlikedmodes.entity';

@Entity('modes')
export class Mode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 24 })
  mode_name: string;

  @Column({ type: 'boolean', default: false })
  is_community_mode: boolean;

  @Column({ type: 'boolean', default: false })
  is_cummander_mode: boolean;

  @Column({ type: 'int', nullable: true })
  time: number;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp without time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp without time zone' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp without time zone' })
  deleted_at: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  created_by: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  updated_by: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  deleted_by: string;

  @OneToMany(() => UserSharedMode, (userSharedMode) => userSharedMode.mode, {
    cascade: true,
    lazy: true,
  })
  sharedUsers: Promise<UserSharedMode[]>;

  @OneToMany(() => UserLikedMode, (like) => like.mode, { lazy: true })
  likedBy: Promise<UserLikedMode[]>;
}
