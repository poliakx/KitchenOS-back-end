/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.alterColumn('recipes', 'yield_weight', {
    type: 'numeric(12, 6)'
  });
  pgm.alterColumn('recipes', 'portion_weight', {
    type: 'numeric(12, 6)'
  });
  pgm.sql(`
    UPDATE recipes SET yield_weight  = yield_weight / 1000, portion_weight = portion_weight / 1000, yield_unit = 'kg' WHERE  yield_unit = 'g' 
    `);
  
  pgm.sql(`
    UPDATE recipes SET yield_weight  = yield_weight / 1000, portion_weight = portion_weight / 1000, yield_unit = 'l' WHERE  yield_unit = 'ml' 
    `);
  pgm.alterColumn('recipes', 'yield_unit', {
    default:'kg'
  }); 
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.alterColumn('recipes', 'yield_unit', {
    default:'g'
  }); 
  // lossy: recipes that were already in kg or l before up will also be converted to g and ml
  pgm.sql(`
    UPDATE recipes SET yield_weight  = yield_weight * 1000, portion_weight = portion_weight * 1000, yield_unit = 'g' WHERE  yield_unit = 'kg' 
    `);
  
  pgm.sql(`
    UPDATE recipes SET yield_weight  = yield_weight * 1000, portion_weight = portion_weight * 1000, yield_unit = 'ml' WHERE  yield_unit = 'l' 
    `);

  pgm.alterColumn('recipes', 'yield_weight', {
    type: 'numeric(10, 2)'
  });
  pgm.alterColumn('recipes', 'portion_weight', {
    type: 'numeric(10, 2)'
  });
};
