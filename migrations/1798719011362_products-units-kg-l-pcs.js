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
 
  pgm.sql(`
    ALTER TABLE recipe_ingredients ALTER COLUMN quantity        TYPE NUMERIC(12,6);
    ALTER TABLE products           ALTER COLUMN quantity        TYPE NUMERIC(12,6);
    ALTER TABLE stock_movements    ALTER COLUMN quantity        TYPE NUMERIC(12,6);
    ALTER TABLE stock_movements    ALTER COLUMN quantity_before TYPE NUMERIC(12,6);
    ALTER TABLE stock_movements    ALTER COLUMN quantity_after  TYPE NUMERIC(12,6);
  `);

 
  pgm.sql(`
    UPDATE products SET unit = 'kg' WHERE unit = 'g';
    UPDATE products SET unit = 'l'  WHERE unit = 'ml';
    UPDATE recipes  SET yield_unit = 'kg' WHERE yield_unit = 'g';
    UPDATE recipes  SET yield_unit = 'l'  WHERE yield_unit = 'ml';
  `);

 
  pgm.sql(`
    CREATE TYPE product_unit_new AS ENUM ('kg', 'l', 'pcs');

    ALTER TABLE products ALTER COLUMN unit DROP DEFAULT;
    ALTER TABLE products ALTER COLUMN unit TYPE product_unit_new USING unit::text::product_unit_new;
    ALTER TABLE products ALTER COLUMN unit SET DEFAULT 'kg';

    ALTER TABLE recipes ALTER COLUMN yield_unit DROP DEFAULT;
    ALTER TABLE recipes ALTER COLUMN yield_unit TYPE product_unit_new USING yield_unit::text::product_unit_new;
    ALTER TABLE recipes ALTER COLUMN yield_unit SET DEFAULT 'kg';

    DROP TYPE product_unit;
    ALTER TYPE product_unit_new RENAME TO product_unit;
  `);
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */

/**
 * Lossy: g/ml labels are NOT restored (we can't tell which rows were g before up).
 * Narrowing quantity back to (12,3) rounds values; quantities below 0.0005
 * become 0 and fail CHECK (quantity > 0), so down fails if such rows exist.
 */
export const down = (pgm) => {
  pgm.sql(`
    CREATE TYPE product_unit_old AS ENUM ('g', 'ml', 'pcs', 'kg', 'l');

    ALTER TABLE products ALTER COLUMN unit DROP DEFAULT;
    ALTER TABLE products ALTER COLUMN unit TYPE product_unit_old USING unit::text::product_unit_old;
    ALTER TABLE products ALTER COLUMN unit SET DEFAULT 'g';

    ALTER TABLE recipes ALTER COLUMN yield_unit DROP DEFAULT;
    ALTER TABLE recipes ALTER COLUMN yield_unit TYPE product_unit_old USING yield_unit::text::product_unit_old;
    ALTER TABLE recipes ALTER COLUMN yield_unit SET DEFAULT 'kg';

    DROP TYPE product_unit;
    ALTER TYPE product_unit_old RENAME TO product_unit;
  `);

  pgm.sql(`
    ALTER TABLE stock_movements    ALTER COLUMN quantity_after  TYPE NUMERIC(12,3) USING ROUND(quantity_after, 3);
    ALTER TABLE stock_movements    ALTER COLUMN quantity_before TYPE NUMERIC(12,3) USING ROUND(quantity_before, 3);
    ALTER TABLE stock_movements    ALTER COLUMN quantity        TYPE NUMERIC(12,3) USING ROUND(quantity, 3);
    ALTER TABLE products           ALTER COLUMN quantity        TYPE NUMERIC(12,3) USING ROUND(quantity, 3);
    ALTER TABLE recipe_ingredients ALTER COLUMN quantity        TYPE NUMERIC(12,3) USING ROUND(quantity, 3);
  `);
};
