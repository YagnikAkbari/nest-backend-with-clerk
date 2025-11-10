import {
  IsOptional,
  IsString,
  IsBoolean,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';
import { ModeConfigItem } from './create-mode.dto';

export class UpdateModeDto {
  @IsString()
  @MaxLength(24)
  @IsNotEmpty()
  mode_name?: string;

  @IsOptional()
  @IsBoolean()
  is_community_mode?: boolean;

  @IsOptional()
  @IsBoolean()
  is_cummander_mode?: boolean;

  @IsOptional()
  config?: ModeConfigItem[];
}
