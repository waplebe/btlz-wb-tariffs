/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable('wb_box_tariffs', (table) => {
    table.date('date').primary().comment('Дата (календарный день)');
    table.jsonb('data').notNullable().comment('Массив тарифов с API');
    table.timestamp('updated_at').defaultTo(knex.fn.now()).comment('Время последнего обновления');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists('wb_box_tariffs');
};
