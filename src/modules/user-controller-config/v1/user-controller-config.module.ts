import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserControllerConfigService } from './user-controller-config.service';
import { UserControllerConfigController } from './user-controller-config.controller';
import { UserControllerConfig } from 'src/database/entities/userControllerConfig.entity';
import { UserCategory } from 'src/database/entities/userCategories.entity';
import { Mode } from 'src/database/entities/modes.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserControllerConfig, UserCategory, Mode]),
  ],
  controllers: [UserControllerConfigController],
  providers: [UserControllerConfigService],
  exports: [UserControllerConfigService],
})
export class UserControllerConfigModule {}
