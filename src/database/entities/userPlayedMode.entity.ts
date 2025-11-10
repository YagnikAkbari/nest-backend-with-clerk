import { Entity, PrimaryColumn, CreateDateColumn } from 'typeorm';

@Entity('user_played_modes')
export class UserPlayedMode {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  user_id: string;

  @PrimaryColumn({ type: 'bigint' })
  mode_id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'now()' })
  played_at: Date;
}
