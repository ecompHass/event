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
  // Create enum type for user_type
  pgm.createType('user_type_enum', ['ADMIN', 'ORGANIZADOR', 'USUARIO']);

  // Add user_type column to users table with default value USUARIO
  pgm.addColumn('users', {
    user_type: {
      type: 'user_type_enum',
      notNull: true,
      default: 'USUARIO'
    }
  });

  // Update existing users to have user_type USUARIO (this is automatic due to default)
  // Create index for efficient user type queries
  pgm.createIndex('users', 'user_type');
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  // Drop index first
  pgm.dropIndex('users', 'user_type');
  
  // Remove user_type column from users table
  pgm.dropColumn('users', 'user_type');
  
  // Drop enum type
  pgm.dropType('user_type_enum');
};
