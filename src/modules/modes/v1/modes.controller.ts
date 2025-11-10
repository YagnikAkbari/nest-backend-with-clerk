import {
  Controller,
  Post,
  Body,
  Version,
  Req,
  Get,
  Query,
  BadRequestException,
  Param,
  Patch,
  Delete,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateModeDto } from './dto/create-mode.dto';
import { ModesService } from './modes.service';
import type { Request } from 'express';
import { formatPaginatedResponse } from 'src/common/utils/success-response';
import { ModesQueryParams } from './dto/modes-query-params.dto';
import { plainToInstance } from 'class-transformer';
import { ModeResource } from './resources/mode.resource';
import { clerkClient, getAuth } from '@clerk/express';
import { Mode } from 'src/database/entities/modes.entity';
import { UpdateModeDto } from './dto/update-mode.dto';

@Controller('mode')
export class ModesController {
  constructor(private readonly modesService: ModesService) {}

  @Get()
  @Version('1')
  async getModes(@Query() query: ModesQueryParams) {
    const { type, page, limit, sort } = query;
    const { result, meta } = await this.modesService.findModesList(
      type,
      page,
      limit,
      sort,
    );

    if (meta.last_page > 0 && page > meta.last_page) {
      throw new BadRequestException(
        `Invalid page number. The last available page is ${meta.last_page}.`,
      );
    }

    const userIds = [...new Set(result.map((mode) => mode.created_by))];

    const users = await clerkClient.users.getUserList({
      userId: userIds,
      limit: 100,
    });

    const userMap = new Map(users.data.map((u) => [u.id, u.username]));

    const data = result.map((mode) => {
      const resource = plainToInstance(ModeResource, mode, {
        excludeExtraneousValues: true,
      });
      return {
        ...resource,
        username: userMap.get(mode.created_by) ?? null,
      };
    });

    return formatPaginatedResponse(
      'modes',
      data,
      meta,
      'Modes fetched successfully',
    );
  }

  @Post()
  @Version('1')
  create(@Body() dto: CreateModeDto, @Req() req: Request) {
    const { userId } = getAuth(req);
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.modesService.createMode(dto, userId);
  }

  @Patch(':id')
  @Version('1')
  updateMode(
    @Param('id') id: number,
    @Body() dto: UpdateModeDto,
    @Req() req: Request,
  ) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    return this.modesService.updateMode(id, dto, userId);
  }

  @Delete(':id')
  @Version('1')
  deleteMode(@Param('id') id: number, @Req() req: Request) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    return this.modesService.deleteMode(id, userId);
  }

  @Get('likes')
  @Version('1')
  async getUserLikes(@Req() req: Request) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    const likedModes = await this.modesService.getLikedModesIds(userId);
    return {
      status: 200,
      data: { liked: likedModes.map((data) => data.mode_id) },
      message: 'Liked Modes Fetched successfully',
    };
  }

  @Post(':id/like')
  @Version('1')
  async likeMode(@Param('id') id: string, @Req() req: Request) {
    const { userId } = getAuth(req);

    if (!userId) throw new UnauthorizedException('User not authenticated');
    const result = await this.modesService.likeMode(userId, Number(id));
    return {
      status: 200,
      data: result,
    };
  }

  @Post(':id/unlike')
  @Version('1')
  async unlikeMode(@Param('id') id: string, @Req() req: Request) {
    const { userId } = getAuth(req);

    if (!userId) throw new UnauthorizedException('User not authenticated');
    await this.modesService.unlikeMode(userId, Number(id));
    return {
      status: 200,
      message: 'Mode unliked Mode successfully',
    };
  }

  @Get('/p')
  async getMyModes(
    @Query('type') type: string,
    @Query('page') page = 1,
    @Query('limit') limit = 12,
    @Req() req: Request,
  ) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    let result = {
      result: [],
      meta: {
        total: 0,
        current_page: page,
        last_page: 1,
        limit,
        current_page_record: 0,
      },
    };

    switch (type) {
      case 'PRIVATE':
        result = await this.modesService.getMyModes(userId, +page, +limit);
        break;
      case 'SHARED':
        result = await this.modesService.getSharedModes(userId, +page, +limit);
        break;
      case 'LIKED':
        result = await this.modesService.getLikedModes(userId, +page, +limit);
        break;
      default:
        result = {
          result: [],
          meta: {
            total: 0,
            current_page: page,
            last_page: 1,
            limit,
            current_page_record: 0,
          },
        };
    }

    const userIds = [
      ...new Set(result.result.map((mode: Mode) => mode.created_by)),
    ];

    const users = await clerkClient.users.getUserList({
      userId: userIds,
      limit: 100,
    });

    const userMap = new Map(users.data.map((u) => [u.id, u.username]));

    const data = result.result.map((mode: Mode) => {
      return {
        ...mode,
        username: userMap.get(mode.created_by) ?? null,
      };
    });

    return formatPaginatedResponse(
      'modes',
      data,
      result.meta,
      'Modes fetched successfully',
    );
  }

  @Post('play/:modeId')
  async playMode(@Param('modeId') modeId: string, @Req() req: Request) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');

    return this.modesService.markModeAsPlayed(userId, Number(modeId));
  }

  @Get('played')
  async getPlayedModes(@Req() req: Request) {
    const { userId } = getAuth(req);
    if (!userId) throw new UnauthorizedException('User not authenticated');
    const userPlayedModes = await this.modesService.getPlayedModes(userId);
    return userPlayedModes?.map((m) => ({
      mode_id: Number(m.mode_id),
      played_at: m.played_at,
    }));
  }
}
