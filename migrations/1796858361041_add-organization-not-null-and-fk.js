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
  pgm.addIndex('products', 'organization_id', {
    name: "idx_products_organization_id",
    ifNotExists: true
  })
  pgm.addConstraint('products', 'products_organization_id_fkey', {
    foreignKeys: {
      columns: 'organization_id',
      references: 'organizations(id)',
      onDelete: 'CASCADE'
    }
  })
  pgm.alterColumn('products', 'organization_id', {
    notNull: true
  })
  pgm.alterColumn('users', 'organization_id', {
    notNull: true
  })

};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.alterColumn('users', 'organization_id', {
    notNull: false
  })

  pgm.alterColumn('products', 'organization_id', {
    notNull: false
  })

  pgm.dropConstraint('products', 'products_organization_id_fkey')
};
