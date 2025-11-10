import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class ModesQueryParams {
  @IsOptional()
  @IsIn(['CUMMANDER', 'COMMUNITY'])
  type?: 'CUMMANDER' | 'COMMUNITY';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 10;

  @IsOptional()
  @IsIn(['MOST_LIKED', 'MOST_RECENT'])
  sort?: 'MOST_LIKED' | 'MOST_RECENT';
}
