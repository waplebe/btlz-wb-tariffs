import knex, { Knex } from 'knex';
import { config } from '../config';

let instance: Knex | null = null;

/**
 * Возвращает экземпляр Knex для PostgreSQL.
 * Миграции при первом обращении к БД выполняются из index.ts при старте приложения.
 */
export function getKnex(): Knex {
  if (!instance) {
    instance = knex({
      client: 'pg',
      connection: {
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
      },
      pool: { min: 1, max: 5 },
    });
  }
  return instance;
}

