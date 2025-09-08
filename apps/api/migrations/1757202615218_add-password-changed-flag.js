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
  // Add password_changed_at column to track when password was last changed
  pgm.addColumn('users', {
    password_changed_at: {
      type: 'timestamp',
      notNull: false,
      comment: 'Timestamp of last password change, null for default passwords'
    }
  });

  // Add force_password_change flag for admin accounts
  pgm.addColumn('users', {
    force_password_change: {
      type: 'boolean',
      notNull: true,
      default: false,
      comment: 'Forces user to change password on next login'
    }
  });

  // Create index for efficient queries
  pgm.createIndex('users', 'force_password_change');
  pgm.createIndex('users', 'password_changed_at');
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  // Drop indexes first
  pgm.dropIndex('users', 'password_changed_at');
  pgm.dropIndex('users', 'force_password_change');
  
  // Remove columns
  pgm.dropColumn('users', 'force_password_change');
  pgm.dropColumn('users', 'password_changed_at');
};
