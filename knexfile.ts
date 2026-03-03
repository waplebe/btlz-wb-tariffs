import type { Knex } from 'knex';
import * as path from 'path';

const db = {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'postgres',
};

const config: { [key: string]: Knex.Config } = {
  development: {
    client: 'postgresql',
    connection: db,
    migrations: {
      directory: path.join(__dirname, 'migrations'),
      extension: 'js',
    },
    pool: { min: 1, max: 5 },
  },
  production: {
    client: 'postgresql',
    connection: db,
    migrations: {
      directory: path.join(__dirname, 'migrations'),
      extension: 'js',
    },
    pool: { min: 1, max: 5 },
  },
};

export default config;
