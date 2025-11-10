import {
  Controller,
  Delete,
  Req,
  UnauthorizedException,
  Version,
} from '@nestjs/common';
import { UserService } from './user.service';
import { getAuth } from '@clerk/express';
import type { Request } from 'express';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Delete()
  @Version('1')
  deleteUser(@Req() req: Request) {
    const { userId } = getAuth(req);
    console.log('TESTINGVALUE', getAuth(req));

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.userService.deleteUser(userId);
  }
}
