import type { Knex } from 'knex';
import * as path from 'path';
import { env } from '../env/env';

const connection = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
};

const config: Knex.Config = {
  client: 'pg',
  connection,
  migrations: {
    directory: path.join(__dirname, '..', '..', '..', 'migrations'),
    extension: 'js',
  },
  pool: { min: 1, max: 5 },
};

export default config;
