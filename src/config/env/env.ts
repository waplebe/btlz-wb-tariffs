import * as path from 'path';

/**
 * Конфигурация из переменных окружения.
 * Поддерживаются POSTGRES_* (шаблон btlz-wb-test) и DB_*.
 */
export const env = {
  db: {
    host: process.env.DB_HOST ?? process.env.POSTGRES_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? process.env.POSTGRES_PORT) || 5432,
    user: process.env.DB_USER ?? process.env.POSTGRES_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? process.env.POSTGRES_PASSWORD ?? 'postgres',
    database: process.env.DB_NAME ?? process.env.POSTGRES_DB ?? 'postgres',
  },
  wb: {
    token: process.env.WB_TOKEN ?? '',
    boxTariffsUrl:
      process.env.WB_TARIFFS_BOX_URL ?? 'https://common-api.wildberries.ru/api/v1/tariffs/box',
  },
  google: {
    sheetIds: (process.env.GOOGLE_SHEETS_IDS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    serviceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON ?? '',
  },
  fetchCron: process.env.FETCH_CRON ?? '0 * * * *',
  sheetsSyncCron: process.env.SHEETS_SYNC_CRON ?? '*/15 * * * *',
};

/** Путь к миграциям: в runtime это dist/migrations */
export const migrationsDir = path.join(__dirname, '..', '..', 'migrations');
