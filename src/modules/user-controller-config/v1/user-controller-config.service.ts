import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserControllerConfig } from 'src/database/entities/userControllerConfig.entity';
import { ConfigItemDto } from './dto/update-user-controller-config.dto';
import { UserCategory } from 'src/database/entities/userCategories.entity';
import { Mode } from 'src/database/entities/modes.entity';

@Injectable()
export class UserControllerConfigService {
  constructor(
    @InjectRepository(UserControllerConfig)
    private readonly configRepo: Repository<UserControllerConfig>,
    @InjectRepository(UserCategory)
    private readonly categoryRepo: Repository<UserCategory>,
    @InjectRepository(Mode)
    private readonly modeRepo: Repository<Mode>,
  ) {}

  async update(
    useId: string,
    dto: ConfigItemDto[],
  ): Promise<UserControllerConfig> {
    let config = await this.configRepo.findOneBy({ user_id: useId });

    if (config) {
      config.config = dto;
    } else {
      config = this.configRepo.create({ ...dto, user_id: useId });
    }
    return this.configRepo.save(config);
  }

  async findDefault() {
    const configs = await this.configRepo.find({
      where: { is_default: true },
    });

    if (!configs.length) return null;

    const defaultConfig = configs[0];

    const categoryIds = defaultConfig.config.map((c) => c.category_id);
    const modeIds = defaultConfig.config.flatMap((c) => c.modes);

    const categories = await this.categoryRepo.find({
      where: { id: In(categoryIds) },
    });

    const modes = await this.modeRepo.find({
      where: { id: In(modeIds) },
    });

    return defaultConfig.config.map((c) => {
      const category = categories.find((cat) => cat.id === c.category_id);

      const categoryModes = c.modes.map((modeId) => {
        const mode = modes.find((m) => m.id === modeId);
        return mode;
      });

      return {
        id: c.category_id,
        category: category,
        modes: categoryModes?.filter(Boolean),
      };
    });
  }

  async findUserDefaultConfig(userId: string) {
    const configs = await this.configRepo.find({
      where: { user_id: userId },
    });

    if (!configs.length) return null;

    const defaultConfig = configs[0];

    const categoryIds = defaultConfig.config.map((c) => c.category_id);
    const modeIds = defaultConfig.config.flatMap((c) => c.modes);

    const categories = await this.categoryRepo.find({
      where: { id: In(categoryIds) },
    });

    const modes = await this.modeRepo.find({
      where: { id: In(modeIds) },
    });

    return defaultConfig.config.map((c) => {
      const category = categories.find((cat) => cat.id === c.category_id);

      const categoryModes = c.modes.map((modeId) => {
        const mode = modes.find((m) => m.id === modeId);
        return mode;
      });

      return {
        id: c.category_id,
        category: category,
        modes: categoryModes,
      };
    });
  }

  async findAll(): Promise<UserControllerConfig[]> {
    return await this.configRepo.find();
  }
}
