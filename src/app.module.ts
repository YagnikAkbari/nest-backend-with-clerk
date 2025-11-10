import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { envValidationSchema } from './config/env.config';
import { databaseConfig } from './config/database.config';
import { ModesModule } from './modules/modes/v1/modes.module';
import { UserSharedModeModule } from './modules/user-shared-modes/v1/user-shared-modes.module';
import { UserLikedModeModule } from './modules/user-liked-modes/v1/user-liked-modes.module';
import { UserCategoryModule } from './modules/categories/v1/user-category.module';
import { UserControllerConfigModule } from './modules/user-controller-config/v1/user-controller-config.module';
import { UserModule } from './modules/user/v1/user.module';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 20,
      },
    ]),
    ModesModule,
    UserSharedModeModule,
    UserLikedModeModule,
    UserCategoryModule,
    UserModule,
    UserControllerConfigModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
