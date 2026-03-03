/**
 * Реэкспорт конфигурации из src/config/env (шаблон btlz-wb-test).
 */
import { env, migrationsDir } from './config/env/env';

export const config = env;
export { migrationsDir };
