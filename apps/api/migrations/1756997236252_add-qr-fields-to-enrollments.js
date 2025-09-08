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
  // Add new fields for QR Code and ticket email functionality
  pgm.addColumns('enrollments', {
    qr_code_hash: {
      type: 'varchar(255)',
      notNull: false,
      comment: 'Hash of the QR Code for validation'
    },
    ticket_sent_at: {
      type: 'timestamp',
      notNull: false,
      comment: 'Timestamp when the ticket email was sent'
    }
  });

  // Create index for QR code hash for efficient lookups
  pgm.createIndex('enrollments', 'qr_code_hash');
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropIndex('enrollments', 'qr_code_hash');
  pgm.dropColumns('enrollments', ['qr_code_hash', 'ticket_sent_at']);
};
