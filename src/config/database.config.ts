import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT ?? '5432', 10),
  username: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'postgres',
  database: process.env.PG_DATABASE || 'cummander',
  entities: [join(__dirname, '../database/entities/*.entity.{ts,js}')],
  synchronize: false,
  logging: process.env.DB_LOGGING === 'true',
  ssl: true,
  retryAttempts: 5,
  retryDelay: 5000,
});
