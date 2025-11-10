import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserCategory } from 'src/database/entities/userCategories.entity';
import { Repository } from 'typeorm';
import { CreateUserCategoryDto } from './dto/create-user-category.dto';

@Injectable()
export class UserCategoryService {
  constructor(
    @InjectRepository(UserCategory)
    private readonly categoryRepo: Repository<UserCategory>,
  ) {}

  async createCategory(dto: CreateUserCategoryDto): Promise<UserCategory> {
    const category = this.categoryRepo.create(dto);
    return await this.categoryRepo.save(category);
  }

  async updateCategory(
    id: number,
    dto: CreateUserCategoryDto,
  ): Promise<UserCategory> {
    const category = await this.categoryRepo.findOne({ where: { id } });

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    Object.assign(category, dto);

    return await this.categoryRepo.save(category);
  }

  async findAll(): Promise<UserCategory[]> {
    return await this.categoryRepo.find();
  }

  async findDefaultCategories(): Promise<UserCategory[]> {
    return await this.categoryRepo.find({
      where: { is_default: true },
    });
  }
}
