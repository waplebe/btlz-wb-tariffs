import cron from 'node-cron';
import { config } from '../config';
import { fetchBoxTariffs } from '../services/wbTariffs';
import { upsertTariffsForDate } from '../services/tariffsRepository';
import { getLatestTariffs } from '../services/tariffsRepository';
import { syncTariffsToSheets } from '../services/googleSheets';

function todayDate(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

/**
 * Задача: получить тарифы с WB и сохранить/обновить за текущий день.
 */
export async function runFetchTariffs(): Promise<void> {
  const data = await fetchBoxTariffs();
  if (!data) return;

  const date = todayDate();
  await upsertTariffsForDate(date, data);
  console.log('[Scheduler] Тарифы за', date, 'сохранены, записей:', data.length);
}

/**
 * Задача: выгрузить последние тарифы из БД в Google-таблицы.
 */
export async function runSyncSheets(): Promise<void> {
  const items = await getLatestTariffs();
  if (items.length === 0) {
    console.log('[Scheduler] Нет данных для выгрузки в Google Sheets');
    return;
  }
  await syncTariffsToSheets(items);
}

/**
 * Запуск планировщика: ежечасный сбор тарифов и периодическая синхронизация с Google.
 */
export function startScheduler(): void {
  cron.schedule(config.fetchCron, runFetchTariffs, { timezone: 'Europe/Moscow' });
  cron.schedule(config.sheetsSyncCron, runSyncSheets, { timezone: 'Europe/Moscow' });
  console.log('[Scheduler] Cron: fetch', config.fetchCron, ', sheets', config.sheetsSyncCron);
}
