import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosResponse } from 'axios';

@Injectable()
export class UserService {
  constructor(private readonly configService: ConfigService) {}
  async deleteUser(userId: string) {
    try {
      const secretToken = this.configService.get<string>('CLERK_SECRET_KEY');
      const response: AxiosResponse = await axios.delete(
        `https://api.clerk.com/v1/users/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${secretToken}`,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data || 'Failed to delete user',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
