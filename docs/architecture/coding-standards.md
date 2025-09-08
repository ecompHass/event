# Coding Standards

### Padrões de Código
* [cite_start]O código seguirá as regras definidas pelos arquivos de configuração do ESLint e Prettier na raiz do projeto[cite: 803].
* [cite_start]Todo código novo deve ser fortemente tipado com TypeScript[cite: 803].

### Padrões de Segurança
* [cite_start]**Autenticação:** A autenticação será baseada em tokens JWT[cite: 823].
* [cite_start]**Senhas:** As senhas serão sempre armazenadas com hash (ex: bcrypt)[cite: 1055].
* [cite_start]**Comunicação:** Todo o tráfego para o cluster deve ser via HTTPS[cite: 825].
* [cite_start]**Validação:** Toda entrada de dados na API deve ser rigorosamente validada para prevenir ataques como XSS e SQL Injection[cite: 821, 1054].