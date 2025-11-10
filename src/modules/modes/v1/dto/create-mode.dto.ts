import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
export type modeTime = [number, number] | number | null;
interface ModeStroke {
  isRandom?: boolean;
  zone?: 'random' | 'middle' | 'top' | 'base';
}

export interface ModeConfigItem {
  run?: modeTime;
  speed?: modeTime;
  stroke?: ModeStroke;
  stop?: modeTime;
}

export type ModeConfig = ModeConfigItem[];

export class CreateModeDto {
  @IsString()
  @MaxLength(24)
  @IsNotEmpty()
  mode_name: string;

  @IsOptional()
  @IsBoolean()
  is_community_mode?: boolean;

  @IsOptional()
  @IsBoolean()
  is_cummander_mode?: boolean;

  @IsOptional()
  config?: ModeConfig;
}
