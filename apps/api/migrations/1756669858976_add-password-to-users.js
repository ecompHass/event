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
  // Add password column to users table
  pgm.addColumn('users', {
    password: {
      type: 'varchar(255)',
      notNull: true,
      default: '' // Temporary default to allow existing records
    }
  });

  // After adding the column, remove the default (new users will need to provide password)
  pgm.alterColumn('users', 'password', {
    notNull: true
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  // Remove password column from users table
  pgm.dropColumn('users', 'password');
};
