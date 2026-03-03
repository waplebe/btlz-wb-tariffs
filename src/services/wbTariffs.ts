import axios, { AxiosError } from 'axios';
import { config } from '../config';
import type { WbBoxTariffsResponse } from '../types/wb-tariffs';

/**
 * Получает данные по API "Тарифы коробов" WB.
 * @returns массив тарифов или null при ошибке
 */
export async function fetchBoxTariffs(): Promise<WbBoxTariffsResponse | null> {
  const { token, boxTariffsUrl } = config.wb;
  if (!token) {
    console.warn('[WB] WB_TOKEN не задан, запрос к API пропущен');
    return null;
  }

  try {
    const { data } = await axios.get<WbBoxTariffsResponse>(boxTariffsUrl, {
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    if (!Array.isArray(data)) {
      console.warn('[WB] Ответ API не является массивом:', typeof data);
      return null;
    }

    return data;
  } catch (err) {
    const ax = err as AxiosError;
    console.error('[WB] Ошибка запроса тарифов:', ax.response?.status, ax.message);
    return null;
  }
}
