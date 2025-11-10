import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UnauthorizedException,
  Param,
  Put,
} from '@nestjs/common';
import { UserCategoryService } from './user-category.service';
import { CreateUserCategoryDto } from './dto/create-user-category.dto';
import { UserCategory } from 'src/database/entities/userCategories.entity';
import type { Request } from 'express';
import { getAuth } from '@clerk/express';
import { UpdateUserCategoryDto } from './dto/update-user-category.dto';
@Controller('categories')
export class UserCategoryController {
  constructor(private readonly userCategoryService: UserCategoryService) {}

  @Post()
  async create(
    @Body() dto: CreateUserCategoryDto,
    @Req() req: Request,
  ): Promise<UserCategory> {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    return await this.userCategoryService.createCategory(dto);
  }

  @Put(':id')
  async edit(
    @Param('id') id: number,
    @Body() dto: UpdateUserCategoryDto,
    @Req() req: Request,
  ): Promise<UserCategory> {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    return await this.userCategoryService.updateCategory(id, dto);
  }

  @Get()
  async findAll(): Promise<UserCategory[]> {
    return await this.userCategoryService.findAll();
  }

  @Get('defaults')
  async findDefaults(): Promise<{
    status: 200;
    categories: UserCategory[];
    message: string;
  }> {
    const categories = await this.userCategoryService.findDefaultCategories();
    return {
      status: 200,
      categories,
      message: 'Mode unliked Mode successfully',
    };
  }
}
