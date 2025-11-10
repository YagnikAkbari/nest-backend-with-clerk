import { IsArray, IsNumber } from 'class-validator';

export class ConfigItemDto {
  @IsNumber()
  category_id: number;
  @IsArray()
  modes: number[];
}
