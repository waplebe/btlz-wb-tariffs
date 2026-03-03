import { getKnex } from '../db';
import type { WbBoxTariffItem } from '../types/wb-tariffs';

/**
 * Сохраняет или обновляет тарифы за указанную дату (календарный день).
 * Данные за один день обновляются при каждом ежечасном запросе.
 */
export async function upsertTariffsForDate(date: string, data: WbBoxTariffItem[]): Promise<void> {
  const knex = getKnex();
  await knex('wb_box_tariffs')
    .insert({
      date,
      data: JSON.stringify(data),
      updated_at: knex.fn.now(),
    })
    .onConflict('date')
    .merge({
      data: JSON.stringify(data),
      updated_at: knex.fn.now(),
    });
}

/**
 * Возвращает актуальные тарифы за последнюю сохранённую дату (для выгрузки в Google).
 * Если нужны тарифы за конкретную дату — можно добавить метод по date.
 */
export async function getLatestTariffs(): Promise<WbBoxTariffItem[]> {
  const knex = getKnex();
  const row = await knex('wb_box_tariffs')
    .orderBy('date', 'desc')
    .limit(1)
    .first();

  if (!row?.data) return [];
  return Array.isArray(row.data) ? row.data : [];
}
