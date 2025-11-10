import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateUserCategoryDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
