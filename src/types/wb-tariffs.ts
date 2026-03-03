/**
 * Элемент ответа API "Тарифы коробов" (примерная структура по документации WB).
 * Реальные поля могут отличаться; в БД храним сырой массив как JSON.
 */
export interface WbBoxTariffItem {
  /** Коэффициент (часто используется для сортировки) */
  coefficient?: number;
  [key: string]: unknown;
}

/** Ответ API GET /api/v1/tariffs/box — массив тарифов */
export type WbBoxTariffsResponse = WbBoxTariffItem[];

/** Запись в БД: тарифы на одну дату */
export interface WbBoxTariffsRow {
  date: string; // YYYY-MM-DD
  data: WbBoxTariffItem[];
  updated_at: Date;
}
