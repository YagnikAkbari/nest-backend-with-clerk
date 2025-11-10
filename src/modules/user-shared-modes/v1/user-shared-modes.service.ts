import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSharedMode } from 'src/database/entities/usersharedmodes.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserSharedModesService {
  constructor(
    @InjectRepository(UserSharedMode)
    private readonly userSharedModeRepo: Repository<UserSharedMode>,
  ) {}
  async create(userId: string, modeId: number) {
    const entry = this.userSharedModeRepo.create({
      user_id: userId,
      mode_id: modeId,
    });
    return this.userSharedModeRepo.save(entry);
  }
}
