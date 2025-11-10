import { Expose, Type } from 'class-transformer';

class Category {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  is_default: boolean;
}

class Mode {
  @Expose()
  id: number;

  @Expose()
  mode_name: string;

  @Expose()
  time: string;

  @Expose()
  is_community_mode: boolean;

  @Expose()
  is_cummander_mode: boolean;

  @Expose()
  config: any[];

  @Expose()
  username: string;
}

export class UserControllerConfigResource {
  @Expose()
  id: number;

  @Expose()
  @Type(() => Category)
  category: Category;

  @Expose()
  @Type(() => Mode)
  modes: Mode[];
}
