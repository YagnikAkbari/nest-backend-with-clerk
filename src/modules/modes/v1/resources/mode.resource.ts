import { Expose, Type } from 'class-transformer';

export class ModeResource {
  @Expose()
  @Type(() => Number)
  id: number;

  @Expose()
  mode_name: string;

  @Expose()
  time: string;

  @Expose()
  config: any[];

  @Expose()
  created_by: string;

  @Expose()
  @Type(() => Number)
  likesCount: number;
}
