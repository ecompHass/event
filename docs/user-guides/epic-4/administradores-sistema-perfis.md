# Guia do Administrador - Sistema de Perfis e Controle de Acesso

## Visão Geral

Como **Administrador** da Plataforma de Eventos Cristãos, você possui controle total sobre o sistema, incluindo a gestão de perfis de usuário. Este guia detalha como gerenciar organizadores e manter a segurança da plataforma.

## Suas Permissões como Administrador

✅ **Acesso Total:** Todas as funcionalidades da plataforma  
✅ **Gestão de Usuários:** Promover usuários comuns a organizadores  
✅ **Supervisão:** Visualizar e gerenciar eventos de todos os organizadores  
✅ **Auditoria:** Acesso a logs de sistema e histórico de alterações  
✅ **Configurações:** Ajustes administrativos da plataforma  

## Como Promover um Usuário a Organizador

### Passo a Passo:

1. **Acesse o Painel Administrativo**
   - Faça login na plataforma
   - No menu principal, clique em **"Administração"**
   - Selecione **"Gerenciar Usuários"**

2. **Encontre o Usuário**
   - Use a barra de pesquisa para encontrar por nome ou email
   - Ou navegue pela lista de usuários cadastrados
   - Filtre por **"Usuários Comuns"** se necessário

3. **Promova o Usuário**
   - Clique no botão **"Promover para Organizador"** ao lado do usuário
   - Confirme a ação na janela de confirmação
   - O usuário receberá uma notificação por email sobre a promoção

### ⚠️ Importante:
- **Apenas você pode promover usuários** - Esta é uma funcionalidade exclusiva de administradores
- **Avalie cuidadosamente** - Organizadores terão acesso para criar e gerenciar eventos
- **Processo irreversível** - Atualmente não há downgrade automático de perfis

## Interface do Administrador

### Menu Principal
Você verá opções adicionais no menu que outros usuários não possuem:

```
📊 Dashboard Administrativo
├── 👥 Gerenciar Usuários
│   ├── Listar todos os usuários
│   ├── Promover usuários
│   └── Histórico de promoções
├── 📅 Supervisionar Eventos
│   ├── Eventos de todos organizadores
│   ├── Moderar conteúdo
│   └── Relatórios de atividade
└── 🔧 Configurações do Sistema
    ├── Logs de auditoria
    ├── Configurações gerais
    └── Monitoramento
```

### Dashboard de Usuários
- **Lista completa** de todos os usuários registrados
- **Indicadores visuais** para cada tipo de perfil:
  - 🔴 **Admin** - Você e outros administradores
  - 🟡 **Organizador** - Usuários que podem criar eventos
  - 🟢 **Usuário** - Usuários comuns (participantes)

## Auditoria e Segurança

### Logs de Atividade
Você pode acompanhar:
- **Promoções de usuários** - Quem foi promovido, quando e por qual admin
- **Tentativas de acesso não autorizado** - Usuários tentando acessar áreas restritas
- **Criação de eventos** - Atividade dos organizadores
- **Alterações no sistema** - Mudanças importantes na plataforma

### Relatórios Disponíveis
- **Relatório de Usuários** - Estatísticas por tipo de perfil
- **Relatório de Eventos** - Atividade de criação de eventos
- **Relatório de Segurança** - Tentativas de acesso e anomalias

## Primeiro Acesso (Configuração Inicial)

### Como Admin Inicial
Se você é o primeiro administrador do sistema:

1. **Credenciais Padrão** - Verifique com a equipe técnica as credenciais iniciais
2. **Altere a Senha** - Imediatamente após o primeiro login
3. **Configure seu Perfil** - Adicione informações pessoais e de contato
4. **Revise Configurações** - Ajuste configurações gerais da plataforma

### Criando Outros Administradores
⚠️ **Funcionalidade Futura** - Atualmente, novos administradores devem ser criados pela equipe técnica.

## Melhores Práticas de Segurança

### ✅ Recomendações:
- **Avalie criteriosamente** antes de promover usuários
- **Mantenha registro** de quem você promove e por quê
- **Monitore atividade** dos organizadores regularmente
- **Revise logs** periodicamente para identificar atividades suspeitas
- **Use senhas fortes** e considere autenticação em duas etapas quando disponível

### ❌ Evite:
- Promover usuários sem verificar identidade
- Compartilhar credenciais administrativas
- Ignorar alertas de segurança
- Deixar sessão administrativa aberta em computadores compartilhados

## Resolução de Problemas

### Problemas Comuns:

**"Não consigo promover um usuário"**
- Verifique se você está logado como administrador
- Confirme que o usuário não já é organizador
- Tente atualizar a página e fazer login novamente

**"O botão de administração não aparece"**
- Seu perfil pode não estar definido como ADMIN
- Entre em contato com a equipe técnica para verificação

**"Usuário promovido não recebeu notificação"**
- Verifique se o email do usuário está correto
- Confirme se a promoção foi registrada no sistema
- Solicite ao usuário para fazer logout e login novamente

## Suporte Técnico

Para problemas que não conseguir resolver:
- **Email:** suporte-admin@plataforma-eventos.com.br
- **Documentação Técnica:** Consulte a equipe de desenvolvimento
- **Escalação:** Para problemas críticos de segurança, contate imediatamente

## Controle de Versões

| Versão | Data | Alterações | Responsável |
|--------|------|------------|-------------|
| 1.0 | 06/09/2025 | Criação inicial do guia | Winston (Arquiteto) |

---

> 🔒 **Lembre-se:** Como administrador, você é responsável pela segurança e integridade da plataforma. Use seus privilégios com responsabilidade.