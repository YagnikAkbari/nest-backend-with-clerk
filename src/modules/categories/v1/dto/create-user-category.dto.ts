import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateUserCategoryDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
