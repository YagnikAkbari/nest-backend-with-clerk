import { Module } from '@nestjs/common';
import { UserSharedModesService } from './user-shared-modes.service';
import { UserSharedModesController } from './user-shared-modes.controller';
import { UserSharedMode } from 'src/database/entities/usersharedmodes.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([UserSharedMode])],
  providers: [UserSharedModesService],
  controllers: [UserSharedModesController],
  exports: [UserSharedModesService],
})
export class UserSharedModeModule {}
