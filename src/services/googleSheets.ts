import { google } from 'googleapis';
import { config } from '../config';
import type { WbBoxTariffItem } from '../types/wb-tariffs';

const SHEET_NAME = 'stocks_coefs';

/**
 * Сортировка по возрастанию коэффициента (поля coefficient или аналог).
 */
function sortByCoefficient(items: WbBoxTariffItem[]): WbBoxTariffItem[] {
  return [...items].sort((a, b) => {
    const ca = Number(a?.coefficient ?? a?.coef ?? 0);
    const cb = Number(b?.coefficient ?? b?.coef ?? 0);
    return ca - cb;
  });
}

/**
 * Преобразует массив тарифов в строки для листа: первая строка — заголовки, далее данные.
 */
function tariffRows(items: WbBoxTariffItem[]): string[][] {
  if (items.length === 0) return [];

  const keys = new Set<string>();
  items.forEach((obj) => Object.keys(obj).forEach((k) => keys.add(k)));
  const headers = Array.from(keys);
  const rows: string[][] = [headers];

  for (const item of items) {
    rows.push(headers.map((h) => String((item as Record<string, unknown>)[h] ?? '')));
  }
  return rows;
}

function colLetter(n: number): string {
  if (n <= 0) return 'A';
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/**
 * Создаёт лист stocks_coefs, если его ещё нет.
 */
async function ensureSheet(sheets: ReturnType<typeof google.sheets>, spreadsheetId: string): Promise<void> {
  const { data } = await sheets.spreadsheets.get({ spreadsheetId });
  const exists = data.sheets?.some((s) => s.properties?.title === SHEET_NAME);
  if (exists) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: { title: SHEET_NAME },
          },
        },
      ],
    },
  });
}

/**
 * Обновляет лист stocks_coefs в указанной Google-таблице.
 */
async function updateSheet(auth: unknown, spreadsheetId: string, rows: string[][]): Promise<void> {
  if (rows.length === 0) return;

  const sheets = google.sheets({ version: 'v4', auth: auth as never });
  await ensureSheet(sheets, spreadsheetId);

  const endCol = rows[0].length;
  const endRow = rows.length;
  const range = `${SHEET_NAME}!A1:${colLetter(endCol)}${endRow}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'RAW',
    requestBody: { values: rows },
  });
}

/**
 * Синхронизирует данные тарифов во все настроенные Google-таблицы (лист stocks_coefs).
 */
export async function syncTariffsToSheets(items: WbBoxTariffItem[]): Promise<void> {
  const { sheetIds, serviceAccountJson } = config.google;
  if (sheetIds.length === 0) {
    return;
  }

  let auth: unknown;
  try {
    if (serviceAccountJson) {
      const credentials = JSON.parse(serviceAccountJson);
      const authClient = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      auth = await authClient.getClient();
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      const authClient = new google.auth.GoogleAuth({
        keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      auth = await authClient.getClient();
    } else {
      console.warn('[Google Sheets] Не заданы GOOGLE_SERVICE_ACCOUNT_JSON или GOOGLE_APPLICATION_CREDENTIALS');
      return;
    }
  } catch (e) {
    console.error('[Google Sheets] Ошибка инициализации:', e);
    return;
  }

  const sorted = sortByCoefficient(items);
  const rows = tariffRows(sorted);

  for (const spreadsheetId of sheetIds) {
    try {
      await updateSheet(auth, spreadsheetId.trim(), rows);
      console.log('[Google Sheets] Обновлена таблица', spreadsheetId);
    } catch (e) {
      console.error('[Google Sheets] Ошибка обновления таблицы', spreadsheetId, e);
    }
  }
}
