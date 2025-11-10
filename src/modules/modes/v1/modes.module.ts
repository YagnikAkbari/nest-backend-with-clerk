import { Module } from '@nestjs/common';
import { ModesController } from './modes.controller';
import { ModesService } from './modes.service';
import { Mode } from 'src/database/entities/modes.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSharedModeModule } from 'src/modules/user-shared-modes/v1/user-shared-modes.module';
import { UserLikedModeModule } from 'src/modules/user-liked-modes/v1/user-liked-modes.module';
import { UserPlayedMode } from 'src/database/entities/userPlayedMode.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Mode, UserPlayedMode]),
    UserSharedModeModule,
    UserLikedModeModule,
  ],
  controllers: [ModesController],
  providers: [ModesService],
})
export class ModesModule {}
