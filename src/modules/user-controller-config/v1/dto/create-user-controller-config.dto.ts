import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class ConfigItemDto {
  @IsNumber()
  category_id: number;
  @IsArray()
  modes: number[];
}

export class CreateUserControllerConfigDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConfigItemDto)
  config: ConfigItemDto[];

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
