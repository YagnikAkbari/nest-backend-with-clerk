import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserLikedMode } from 'src/database/entities/userlikedmodes.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserLikedModesService {
  constructor(
    @InjectRepository(UserLikedMode)
    private readonly likedRepo: Repository<UserLikedMode>,
  ) {}

  async getUserLikedModes(userId: string) {
    return this.likedRepo.find({
      where: { user_id: userId },
    });
  }

  async likeMode(userId: string, modeId: number) {
    const exists = await this.likedRepo.findOne({
      where: { user_id: userId, mode_id: modeId },
    });
    if (exists) throw new ConflictException('Mode already liked');

    const like = this.likedRepo.create({ user_id: userId, mode_id: modeId });
    return this.likedRepo.save(like);
  }

  async unlikeMode(userId: string, modeId: number) {
    const result = await this.likedRepo.delete({
      user_id: userId,
      mode_id: modeId,
    });
    return result.affected > 0;
  }
}
