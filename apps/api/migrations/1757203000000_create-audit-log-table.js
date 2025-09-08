/**
 * @param { import("node-pg-migrate").MigrationBuilder } pgm
 */
exports.up = (pgm) => {
  // Criar tabela de auditoria para promoções de usuários
  pgm.createTable('audit_log', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
      comment: 'ID único do registro de auditoria'
    },
    action_type: {
      type: 'varchar(50)',
      notNull: true,
      comment: 'Tipo de ação (ex: USER_PROMOTION, USER_DEMOTION)'
    },
    target_user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users(id)',
      onDelete: 'CASCADE',
      comment: 'ID do usuário que sofreu a ação'
    },
    performed_by_user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users(id)',
      onDelete: 'CASCADE',
      comment: 'ID do admin que executou a ação'
    },
    old_value: {
      type: 'varchar(50)',
      comment: 'Valor anterior (ex: user_type antes da promoção)'
    },
    new_value: {
      type: 'varchar(50)',
      comment: 'Novo valor (ex: user_type após a promoção)'
    },
    details: {
      type: 'jsonb',
      comment: 'Detalhes adicionais da ação em formato JSON'
    },
    created_at: {
      type: 'timestamp with time zone',
      notNull: true,
      default: pgm.func('NOW()'),
      comment: 'Timestamp da ação'
    }
  });

  // Criar índices para performance
  pgm.createIndex('audit_log', 'target_user_id');
  pgm.createIndex('audit_log', 'performed_by_user_id');
  pgm.createIndex('audit_log', 'action_type');
  pgm.createIndex('audit_log', 'created_at');
};

/**
 * @param { import("node-pg-migrate").MigrationBuilder } pgm
 */
exports.down = (pgm) => {
  pgm.dropTable('audit_log');
};