/**
 * @param { import("node-pg-migrate").MigrationBuilder } pgm
 */
exports.up = (pgm) => {
  // Adicionar colunas necessárias para o sistema de auditoria de segurança
  pgm.addColumns('audit_log', {
    user_id: {
      type: 'uuid',
      references: 'users(id)',
      onDelete: 'CASCADE',
      comment: 'ID do usuário que realizou a ação'
    },
    user_email: {
      type: 'varchar(255)',
      comment: 'Email do usuário que realizou a ação'
    },
    user_type: {
      type: 'varchar(20)',
      comment: 'Tipo do usuário (ADMIN, ORGANIZADOR, USUARIO)'
    },
    action: {
      type: 'varchar(100)',
      comment: 'Ação realizada (ex: AUTHORIZED_SENSITIVE_ACCESS, UNAUTHORIZED_ACCESS)'
    },
    endpoint: {
      type: 'varchar(255)',
      comment: 'Endpoint acessado'
    },
    method: {
      type: 'varchar(10)',
      comment: 'Método HTTP (GET, POST, PUT, DELETE)'
    },
    ip: {
      type: 'varchar(45)',
      comment: 'Endereço IP do usuário'
    },
    user_agent: {
      type: 'text',
      comment: 'User agent do navegador'
    },
    success: {
      type: 'boolean',
      notNull: true,
      default: false,
      comment: 'Se a ação foi bem-sucedida'
    },
    error_code: {
      type: 'varchar(50)',
      comment: 'Código do erro, se houver'
    },
    timestamp: {
      type: 'timestamp with time zone',
      notNull: true,
      default: pgm.func('NOW()'),
      comment: 'Timestamp da ação de auditoria'
    }
  });

  // Criar índices para as novas colunas para melhor performance
  pgm.createIndex('audit_log', 'user_id');
  pgm.createIndex('audit_log', 'action');
  pgm.createIndex('audit_log', 'endpoint');
  pgm.createIndex('audit_log', 'ip');
  pgm.createIndex('audit_log', 'success');
  pgm.createIndex('audit_log', 'timestamp');
  
  // Índice composto para consultas comuns
  pgm.createIndex('audit_log', ['user_id', 'timestamp']);
  pgm.createIndex('audit_log', ['success', 'timestamp']);
  pgm.createIndex('audit_log', ['ip', 'success', 'timestamp']);
};

/**
 * @param { import("node-pg-migrate").MigrationBuilder } pgm
 */
exports.down = (pgm) => {
  // Remover índices
  pgm.dropIndex('audit_log', ['ip', 'success', 'timestamp']);
  pgm.dropIndex('audit_log', ['success', 'timestamp']);
  pgm.dropIndex('audit_log', ['user_id', 'timestamp']);
  pgm.dropIndex('audit_log', 'timestamp');
  pgm.dropIndex('audit_log', 'success');
  pgm.dropIndex('audit_log', 'ip');
  pgm.dropIndex('audit_log', 'endpoint');
  pgm.dropIndex('audit_log', 'action');
  pgm.dropIndex('audit_log', 'user_id');

  // Remover colunas
  pgm.dropColumns('audit_log', [
    'user_id',
    'user_email', 
    'user_type',
    'action',
    'endpoint',
    'method',
    'ip',
    'user_agent',
    'success',
    'error_code',
    'timestamp'
  ]);
};