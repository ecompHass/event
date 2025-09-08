# Procedimentos de Rollback - Implementações de Segurança

Este documento descreve os procedimentos para reverter as implementações de segurança caso seja necessário em ambiente de produção.

## 1. Rollback de Database Migration

### Migration: `1757202615218_add-password-changed-flag.js`

**Para reverter:**

```sql
-- Remove colunas adicionadas
ALTER TABLE users DROP COLUMN IF EXISTS password_changed_at;
ALTER TABLE users DROP COLUMN IF EXISTS force_password_change;

-- Remove índice criado
DROP INDEX IF EXISTS idx_users_force_password_change;
```

**Comando de rollback via migration:**
```bash
cd /Users/hass/repos/github/comphass/event/apps/api
npm run migrate:rollback
```

## 2. Rollback de Middlewares de Segurança

### 2.1 Auth Middleware (`src/middleware/auth.ts`)

**Mudanças a reverter:**
- Remove `userType` do `AuthenticatedRequest`
- Remove `requireRole`, `requireAdmin`, `requireAdminOrOrganizer`
- Remove `preventUserTypeModification`
- Remove `enforcePasswordChange`

**Código original básico para restore:**
```typescript
export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

// Manter apenas authenticateToken e optionalAuth básicos
```

### 2.2 Security Monitor (`src/middleware/securityMonitor.ts`)

**Para reverter completamente:**
```bash
rm src/middleware/securityMonitor.ts
```

**Remover importações em outros arquivos onde foi utilizado.**

## 3. Rollback de Controllers

### Auth Controller (`src/controllers/auth.ts`)

**Mudanças a reverter:**
- Remove função `changePassword`
- Remove validações de `forcePasswordChange` no login
- Restaura respostas de login sem flag `forcePasswordChange`

## 4. Rollback de Routes

### Auth Routes (`src/routes/auth.ts`)

**Mudanças a reverter:**
- Remove endpoint `/change-password`
- Remove middleware `preventUserTypeModification` do `/register`

**Código original para restore:**
```typescript
router.post('/register', authLimiter, register);
// Remove linha: router.post('/change-password', authenticateToken, authLimiter, changePassword);
```

## 5. Rollback de Services

### Auth Service (`src/services/auth.ts`)

**Mudanças a reverter:**
- Remove método `changePassword`
- Remove campos `password_changed_at` e `force_password_change` das queries
- Restaura queries originais sem os novos campos

## 6. Rollback de Shared Types

### Shared Types (`packages/shared-types/src/index.ts`)

**Mudanças a reverter:**
- Remove interfaces `ChangePasswordRequest` e `ForcePasswordChangeResponse`
- Remove campos `forcePasswordChange` e `passwordChangedAt` da interface `User`
- Remove campo `forcePasswordChange` da interface `LoginResponse`

## 7. Procedimento de Rollback Completo

### Passo a Passo Ordenado:

1. **Parar aplicação**
   ```bash
   pm2 stop api-production
   # ou
   docker-compose down
   ```

2. **Fazer backup do banco atual**
   ```bash
   pg_dump -U postgres event_platform > backup_before_rollback_$(date +%Y%m%d_%H%M%S).sql
   ```

3. **Reverter migration do banco**
   ```bash
   npm run migrate:rollback
   ```

4. **Reverter código para commit anterior**
   ```bash
   git log --oneline -10  # identificar commit antes das mudanças
   git checkout <commit_hash_anterior>
   # ou
   git revert <commit_hash_das_mudancas>
   ```

5. **Reinstalar dependências se necessário**
   ```bash
   npm install
   ```

6. **Recompilar shared-types se necessário**
   ```bash
   cd packages/shared-types
   npm run build
   ```

7. **Reiniciar aplicação**
   ```bash
   pm2 start api-production
   # ou
   docker-compose up -d
   ```

8. **Verificar funcionalidade básica**
   - Teste de login
   - Teste de registro
   - Verificar logs por erros

## 8. Rollback Parcial (Manter algumas funcionalidades)

### Cenário: Manter RBAC mas remover force password change

1. **Reverter apenas migration do banco**
2. **Remover apenas `enforcePasswordChange` middleware**
3. **Manter `requireRole` e proteções de `user_type`**
4. **Remover endpoint `/change-password`**

### Cenário: Manter password change mas remover monitoramento

1. **Remover apenas `securityMonitor.ts`**
2. **Remover importações do security monitor**
3. **Manter resto da implementação**

## 9. Teste Pós-Rollback

### Checklist de Verificação:

- [ ] Login funciona normalmente
- [ ] Registro funciona normalmente
- [ ] Perfil do usuário carrega corretamente
- [ ] Não há erros de campos inexistentes no banco
- [ ] Logs não mostram erros relacionados às funcionalidades removidas
- [ ] Performance da aplicação mantida
- [ ] Endpoints administrativos funcionam (se mantidos)

## 10. Contatos de Emergência

Em caso de problemas durante rollback:

- **DBA:** [contato-dba]
- **DevOps:** [contato-devops]
- **Desenvolvedor Principal:** [contato-dev]

## 11. Lições Aprendidas

**Para futuras implementações:**

- Implementar feature flags para mudanças críticas
- Fazer rollout gradual (canary deployment)
- Ter ambiente de staging idêntico à produção
- Automatizar procedures de rollback
- Documentar dependências entre componentes

---

**Última atualização:** $(date)
**Versão do documento:** 1.0
**Revisado por:** Sistema de Segurança