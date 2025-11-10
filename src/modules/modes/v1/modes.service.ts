import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateModeDto, ModeConfig, modeTime } from './dto/create-mode.dto';
import { Mode } from 'src/database/entities/modes.entity';
import { UserSharedModesService } from 'src/modules/user-shared-modes/v1/user-shared-modes.service';
import { UserLikedModesService } from 'src/modules/user-liked-modes/v1/user-liked-modes.service';
import { UpdateModeDto } from './dto/update-mode.dto';
import { UserPlayedMode } from 'src/database/entities/userPlayedMode.entity';

@Injectable()
export class ModesService {
  constructor(
    @InjectRepository(Mode)
    private readonly modeRepo: Repository<Mode>,
    private readonly userSharedModesService: UserSharedModesService,
    private readonly userLikedModesService: UserLikedModesService,
    @InjectRepository(UserPlayedMode)
    private readonly userPlayedRepo: Repository<UserPlayedMode>,
  ) {}

  private computeTimeFromConfig(config: ModeConfig): number {
    let totalExpected = 0;

    function processVal(val: any) {
      if (val == null) return { min: 0, max: 0, expected: 0 };
      if (Array.isArray(val)) {
        const a = Number(val[0]);
        const b = Number(val[1]);
        const mn = Math.min(a, b);
        const mx = Math.max(a, b);
        return { min: mn, max: mx, expected: (mn + mx) / 2 };
      }
      const n = Number(val);
      return { min: n, max: n, expected: n };
    }

    config.forEach((item: { run: modeTime; stop: modeTime }) => {
      const runVal = processVal(item.run);
      const stopVal = processVal(item.stop);

      totalExpected += runVal.expected + stopVal.expected;
    });

    return Math.round(totalExpected);
  }

  async findModesList(
    type?: 'CUMMANDER' | 'COMMUNITY',
    page = 1,
    limit = 10,
    sort: 'MOST_RECENT' | 'MOST_LIKED' = 'MOST_RECENT',
  ) {
    const qb = this.modeRepo
      .createQueryBuilder('mode')
      .leftJoin('user_liked_modes', 'likes', 'likes.mode_id = mode.id');

    // Dynamically apply WHERE clause based on the type
    if (type === 'CUMMANDER') {
      qb.where('mode.is_cummander_mode = :flag', { flag: true });
    } else if (type === 'COMMUNITY') {
      // Assuming you have a separate flag for community modes
      // A better model might be `is_cummander_mode = false`
      qb.where('mode.is_community_mode = :flag', { flag: true });
    }

    // CRITICAL: Group by mode to make COUNT work correctly for each mode.
    // Also, select all of mode's columns explicitly for the result.
    qb.select('mode.*')
      .addSelect('COUNT(likes.id)', 'likesCount')
      .groupBy('mode.id');

    // Get the total count of unique modes *before* applying pagination
    const total = await qb.getCount();

    // Dynamically apply ORDER BY based on the sort parameter
    if (sort === 'MOST_LIKED') {
      qb.orderBy('COUNT(likes.id)', 'DESC');
    } else {
      qb.orderBy('mode.created_at', 'DESC');
    }

    // Apply pagination and get the results for the current page
    const result = await qb
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany();

    const meta = {
      total,
      limit,
      current_page: page,
      last_page: Math.ceil(total / limit),
      current_page_record: result.length,
    };

    return { result, meta };
  }

  async createMode(dto: CreateModeDto, userId: string) {
    try {
      if (dto?.mode_name?.trim()?.length > 24) {
        throw new Error('Mode name should not be grator than 24 charactor.');
      }
      const seconds = this.computeTimeFromConfig(dto.config || []);

      const newMode = this.modeRepo.create({
        mode_name: dto.mode_name,
        is_community_mode: dto.is_community_mode ?? false,
        is_cummander_mode: dto.is_cummander_mode ?? false,
        config: dto.config,
        time: seconds,
        created_by: userId,
      });

      const savedMode = await this.modeRepo.save(newMode);
      if (savedMode.is_community_mode) {
        await this.userSharedModesService.create(userId, savedMode.id);
      }
      return {
        status: 201,
        message: 'Mode created successfully',
      };
    } catch (error: unknown) {
      console.log('error create mode', error);
      throw new InternalServerErrorException('Database operation failed');
    }
  }

  async updateMode(id: number, dto: UpdateModeDto, userId: string) {
    try {
      if (dto?.mode_name?.trim()?.length > 24) {
        throw new Error('Mode name should not be grator than 24 charactor.');
      }
      const existingMode = await this.modeRepo.findOne({
        where: { id, deleted_at: null },
      });
      if (!existingMode) {
        throw new NotFoundException(`Mode with id ${id} not found`);
      }

      const seconds = this.computeTimeFromConfig(dto.config);

      const wasCommunity = existingMode.is_community_mode;
      const willBeCommunity =
        dto.is_community_mode ?? existingMode.is_community_mode;

      Object.assign(existingMode, {
        ...dto,
        time: seconds,
        updated_by: userId,
      });

      const savedMode = await this.modeRepo.save(existingMode);

      if (!wasCommunity && willBeCommunity) {
        await this.userSharedModesService.create(userId, savedMode.id);
      }

      return {
        status: 200,
        message: 'Mode updated successfully',
      };
    } catch (error: unknown) {
      console.log('error create mode', error);
      throw new InternalServerErrorException('Database operation failed');
    }
  }

  async deleteMode(id: number, userId: string) {
    const existingMode = await this.modeRepo.findOne({
      where: { id, deleted_at: null },
    });
    if (!existingMode) {
      throw new NotFoundException(`Mode with id ${id} not found`);
    }

    existingMode.deleted_at = new Date();
    existingMode.deleted_by = userId;

    await this.modeRepo.save(existingMode);

    return {
      status: 200,
      message: 'Mode deleted successfully (soft delete)',
    };
  }

  async getLikedModesIds(userId: string) {
    return this.userLikedModesService.getUserLikedModes(userId);
  }

  async likeMode(userId: string, modeId: number) {
    return this.userLikedModesService.likeMode(userId, modeId);
  }
  async unlikeMode(userId: string, modeId: number) {
    return this.userLikedModesService.unlikeMode(userId, modeId);
  }

  async getMyModes(userId: string, page: number, limit: number) {
    const [result, total] = await this.modeRepo.findAndCount({
      where: { created_by: userId, is_community_mode: false },
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      result,
      meta: {
        limit,
        total,
        current_page: page,
        last_page: Math.ceil(total / limit),
        current_page_record: result.length,
      },
    };
  }

  async getSharedModes(userId: string, page: number, limit: number) {
    const qb = this.modeRepo
      .createQueryBuilder('m')
      .innerJoin('user_shared_modes', 's', 's.mode_id = m.id')
      .leftJoin('user_liked_modes', 'l', 'l.mode_id = m.id')
      .where('s.user_id = :userId', { userId })
      .loadRelationCountAndMap('m.likesCount', 'm.likedBy')
      .orderBy('m.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [result, total] = await qb.getManyAndCount();

    return {
      result,
      meta: {
        limit,
        total,
        current_page: page,
        last_page: Math.ceil(total / limit),
        current_page_record: result.length,
      },
    };
  }

  async getLikedModes(userId: string, page: number, limit: number) {
    const qb = this.modeRepo
      .createQueryBuilder('m')
      .addSelect('COUNT(allLikes.user_id)', 'likesCount')
      .addSelect('MAX(l.created_at)', 'l_created_at')
      .innerJoin(
        'user_liked_modes',
        'l',
        'l.mode_id = m.id AND l.user_id = :userId',
        { userId },
      )
      .leftJoin('user_liked_modes', 'allLikes', 'allLikes.mode_id = m.id')
      .groupBy('m.id')
      .orderBy('l_created_at', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit);

    const { entities, raw } = await qb.getRawAndEntities();

    const result = entities.map((entity, idx) => ({
      ...entity,
      likesCount: Number(raw[idx].likesCount),
      l_created_at: raw[idx].l_created_at,
    }));

    const totalQb = this.modeRepo
      .createQueryBuilder('m')
      .innerJoin(
        'user_liked_modes',
        'l',
        'l.mode_id = m.id AND l.user_id = :userId',
        { userId },
      );

    const total = await totalQb.getCount();

    return {
      result,
      meta: {
        limit,
        total,
        current_page: page,
        last_page: Math.ceil(total / limit),
        current_page_record: result.length,
      },
    };
  }

  async markModeAsPlayed(userId: string, modeId: number) {
    const existing = await this.userPlayedRepo.findOne({
      where: { user_id: userId, mode_id: modeId },
    });

    if (existing) {
      return {
        success: true,
        alreadyPlayed: true,
        played_at: existing.played_at,
      };
    }

    const newRecord = this.userPlayedRepo.create({
      user_id: userId,
      mode_id: modeId,
    });

    await this.userPlayedRepo.save(newRecord);

    return {
      success: true,
      alreadyPlayed: false,
      played_at: newRecord.played_at,
    };
  }

  async getPlayedModes(userId: string) {
    return this.userPlayedRepo.find({
      where: { user_id: userId },
      order: { played_at: 'DESC' },
      select: ['mode_id', 'played_at'],
    });
  }
}
