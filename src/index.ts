import 'dotenv/config';
import * as path from 'path';
import knex from 'knex';
import { config, migrationsDir } from './config';
import { startScheduler, runFetchTariffs, runSyncSheets } from './jobs/scheduler';

async function runMigrations(): Promise<void> {
  const knexInstance = knex({
    client: 'pg',
    connection: {
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
    },
    migrations: {
      directory: migrationsDir,
      extension: 'js',
    },
  });

  try {
    await knexInstance.migrate.latest();
    console.log('[DB] Миграции выполнены');
  } finally {
    await knexInstance.destroy();
  }
}

async function main(): Promise<void> {
  console.log('[App] Старт btlz-wb-tariffs');

  await runMigrations();

  await runFetchTariffs();
  await runSyncSheets();

  startScheduler();

  console.log('[App] Работает');
}

main().catch((err) => {
  console.error('[App] Ошибка:', err);
  process.exit(1);
});
