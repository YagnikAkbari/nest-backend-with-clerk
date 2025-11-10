import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserLikedModesService } from './user-liked-modes.service';
import { UserLikedModesController } from './user-liked-modes.controller';
import { UserLikedMode } from 'src/database/entities/userlikedmodes.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserLikedMode])],
  providers: [UserLikedModesService],
  controllers: [UserLikedModesController],
  exports: [UserLikedModesService],
})
export class UserLikedModeModule {}
