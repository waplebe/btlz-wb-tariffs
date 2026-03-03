#!/usr/bin/env node
/**
 * CLI для Knex (миграции) в режиме разработки.
 * Использование: npm run knex:dev (выполняет migrate:latest)
 */
import knex from 'knex';
import config from '../config/knex/knexfile';

const knexInstance = knex(config);

async function main() {
  try {
    await knexInstance.migrate.latest();
    console.log('Migrations done.');
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await knexInstance.destroy();
  }
}

main();
