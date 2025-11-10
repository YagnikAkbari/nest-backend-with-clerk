import {
  Controller,
  Body,
  Get,
  Put,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { UserControllerConfigService } from './user-controller-config.service';
import { UserControllerConfig } from 'src/database/entities/userControllerConfig.entity';
import { ConfigItemDto } from './dto/update-user-controller-config.dto';
import { clerkClient, getAuth } from '@clerk/express';
import type { Request } from 'express';
import { UserControllerConfigResource } from './ControllerConfigResource.resource';
import { plainToInstance } from 'class-transformer';

@Controller('controller')
export class UserControllerConfigController {
  constructor(private readonly configService: UserControllerConfigService) {}

  @Put()
  async update(
    @Body() dto: ConfigItemDto[],
    @Req() req: Request,
  ): Promise<UserControllerConfig> {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    return await this.configService.update(userId, dto);
  }

  @Get('defaults')
  async findDefault() {
    let result = await this.configService.findDefault();
    let userIds: string[] = [];

    result.forEach((category) => {
      const ids = category?.modes?.map((mode) => mode?.created_by) || [];
      userIds = userIds.concat(ids);
    });
    userIds = [...new Set(userIds)];

    const users = await clerkClient.users.getUserList({
      userId: userIds,
      limit: 100,
    });

    const userMap = new Map(users.data.map((u) => [u.id, u.username]));
    console.log('userIds', userIds, userMap);
    result = result?.map((cat) => {
      return {
        ...cat,
        modes: cat?.modes?.map((mode) => ({
          ...mode,
          username: userMap.get(mode.created_by) ?? null,
        })),
      };
    });
    const resource = plainToInstance(UserControllerConfigResource, result, {
      excludeExtraneousValues: true,
    });
    return resource;
  }

  @Get('/default/user')
  async findUserDefault(@Req() req: Request) {
    const { userId } = getAuth(req);
    let result = await this.configService.findUserDefaultConfig(userId);
    let userIds: string[] = [];

    result.forEach((category) => {
      const ids = category?.modes?.map((mode) => mode?.created_by) || [];
      userIds = userIds.concat(ids);
    });
    userIds = [...new Set(userIds)];

    const users = await clerkClient.users.getUserList({
      userId: userIds,
      limit: 100,
    });

    const userMap = new Map(users.data.map((u) => [u.id, u.username]));
    console.log('userIds', userIds, userMap);
    result = result?.map((cat) => {
      return {
        ...cat,
        modes: cat?.modes?.map((mode) => ({
          ...mode,
          username: userMap.get(mode.created_by) ?? null,
        })),
      };
    });
    const resource = plainToInstance(UserControllerConfigResource, result, {
      excludeExtraneousValues: true,
    });
    return {
      status: 200,
      data: resource,
      message: 'Mode unliked Mode successfully',
    };
  }

  @Get()
  async findAll(): Promise<UserControllerConfig[]> {
    return await this.configService.findAll();
  }
}
