# Seção 6: Detalhes dos Épicos

### Épico 1: Fundação & Acesso Essencial

#### História 1.1: Configuração Inicial do Monorepo
* **Como um** Desenvolvedor, **eu quero** a estrutura inicial do monorepo com as aplicações de frontend e backend configuradas, **para que** eu possa começar a desenvolver as funcionalidades de forma organizada.
* **Critérios de Aceite:**
    1. O monorepo está configurado com as pastas `apps/web` (frontend) e `apps/api` (backend).
    2. A pasta `packages/` para código compartilhado existe.
    3. As dependências iniciais de cada aplicação estão instaladas.

#### História 1.2: Conteinerização para Desenvolvimento Local
* **Como um** Desenvolvedor, **eu quero** arquivos Docker e Docker Compose para rodar as aplicações e o banco de dados localmente, **para que** eu tenha um ambiente de desenvolvimento consistente.
* **Critérios de Aceite:**
    1. Existem `Dockerfile` para as aplicações `web` e `api`.
    2. O `docker-compose.yml` sobe os contêineres do frontend, backend e do banco de dados (PostgreSQL).
    3. O README.md contém instruções para rodar o ambiente.

#### História 1.3: Configuração do Banco de Dados e Schema do Usuário
* **Como um** Desenvolvedor, **eu quero** o schema inicial do banco de dados para usuários e um sistema de migrations configurado, **para que** a estrutura do banco de dados seja versionada.
* **Critérios de Aceite:**
    1. Uma ferramenta de migration está configurada.
    2. A primeira migration cria a tabela `users`.
    3. A aplicação backend consegue se conectar ao banco de dados.

#### História 1.4: Criação de Conta com E-mail e Senha
* **Como um** novo Usuário, **eu quero** criar uma conta usando meu e-mail e uma senha, **para que** eu possa acessar a plataforma.
* **Critérios de Aceite:**
    1. Existe um endpoint na API para registrar um novo usuário.
    2. A senha é armazenada de forma segura (hash).
    3. Existe uma UI para o formulário de registro.

#### História 1.5: Login com E-mail e Senha
* **Como um** Usuário registrado, **eu quero** fazer login com meu e-mail e senha, **para que** eu possa acessar minha conta.
* **Critérios de Aceite:**
    1. Existe um endpoint na API para autenticar o usuário.
    2. Em caso de sucesso, um token (JWT) é retornado.
    3. Existe uma UI para o formulário de login.

#### História 1.6: Autenticação Sem Senha (Link Mágico)
* **Como um** Usuário, **eu quero** solicitar um link de login para o meu e-mail, **para que** eu possa acessar minha conta sem senha.
* **Critérios de Aceite:**
    1. Existe uma opção de "entrar com link mágico".
    2. Um endpoint na API envia um e-mail com um token único e de curta duração.
    3. Ao clicar no link, o usuário é autenticado.

### Épico 2: Gestão e Inscrição de Eventos

#### História 2.1: Criação de Evento pelo Organizador
* **Como um** Organizador, **eu quero** preencher um formulário para criar e publicar um novo evento, **para que** eu possa divulgá-lo.
* **Critérios de Aceite:**
    1. Um organizador autenticado pode acessar a página "Criar Evento".
    2. O formulário contém os campos essenciais (nome, data, local, etc.).
    3. O evento é salvo no banco de dados, associado ao organizador.

#### História 2.2: Página de Detalhes Públicos do Evento
* **Como um** Usuário, **eu quero** visualizar uma página com os detalhes de um evento, **para que** eu possa decidir se quero participar.
* **Critérios de Aceite:**
    1. Cada evento possui uma URL pública.
    2. A página exibe as informações do evento.
    3. Um botão "Inscrever-se" é exibido.

#### História 2.3: Fluxo de Inscrição do Participante
* **Como um** Participante logado, **eu quero** me inscrever em um evento com um clique, **para que** eu possa garantir minha vaga.
* **Critérios de Aceite:**
    1. Ao clicar em "Inscrever-se", uma inscrição é criada no banco de dados.
    2. Nenhuma taxa é cobrada do participante.
    3. O usuário é levado para uma página de confirmação.

#### História 2.4: Envio do Ingresso Digital por E-mail
* **Como um** Participante inscrito, **eu quero** receber um e-mail de confirmação com meu ingresso e QR Code, **para que** eu tenha a prova da minha inscrição.
* **Critérios de Aceite:**
    1. Um e-mail transacional é enviado após a inscrição.
    2. O e-mail contém os detalhes do evento e um QR Code único.

### Épico 3: Operação do Evento (Check-in)

#### História 3.1: Lista de Inscritos para o Organizador
* **Como um** Organizador, **eu quero** acessar uma lista dos participantes inscritos, **para que** eu tenha um controle claro do evento.
* **Critérios de Aceite:**
    1. O organizador pode ver uma lista de inscritos por evento.
    2. A lista mostra o nome e o status de check-in.
    3. A lista possui uma funcionalidade de busca.

#### História 3.2: Interface de Scanner de QR Code
* **Como um** Organizador, **eu quero** usar a câmera do meu celular para escanear o QR Code do participante, **para que** eu possa validar sua entrada.
* **Critérios de Aceite:**
    1. Um botão "Iniciar Check-in" ativa a câmera do dispositivo.
    2. A interface da câmera é simples e focada.

#### História 3.3: Validação da Inscrição e Feedback em Tela
* **Como um** Organizador, ao escanear um QR Code, **eu quero** que o sistema valide a inscrição e me dê um feedback visual imediato, **para que** eu possa liberar a entrada com segurança.
* **Critérios de Aceite:**
    1. **Sucesso:** Se o QR Code é válido, a tela fica verde e o status muda para "Presente".
    2. **Duplicado:** Se o check-in já foi realizado, a tela fica amarela com um aviso.
    3. **Inválido:** Se o QR Code não é válido, a tela fica vermelha com um erro.

### Épico 4: Sistema de Perfis e Controle de Acesso

#### História 4.1: Estrutura de Database para Perfis de Usuário
* **Como um** Desenvolvedor, **eu quero** implementar uma estrutura no banco de dados que segregue tipos de usuário (ADMIN, ORGANIZADOR, USUARIO), **para que** o sistema possa diferenciar perfis e aplicar regras de negócio específicas.
* **Critérios de Aceite:**
    1. A tabela `users` possui um campo `user_type` (enum: ADMIN, ORGANIZADOR, USUARIO).
    2. Uma migration aditiva é criada que adiciona o campo sem quebrar dados existentes.
    3. Usuários existentes recebem o perfil padrão `USUARIO`.
    4. O modelo de usuário no backend é atualizado para incluir o novo campo.

#### História 4.2: Sistema de Cadastro Restrito para Organizadores
* **Como um** Administrador do sistema, **eu quero** controlar quem pode se tornar organizador, **para que** apenas usuários autorizados tenham acesso às funcionalidades organizacionais.
* **Critérios de Aceite:**
    1. Usuários comuns não podem se auto-promover a organizadores.
    2. Existe uma interface administrativa para promover usuários a organizadores.
    3. O primeiro usuário do sistema (seed) é automaticamente definido como ADMIN.
    4. Apenas usuários ADMIN podem promover outros usuários a ORGANIZADOR.
    5. O processo de promoção é auditado e registrado no sistema.

#### História 4.3: Interface Condicional Baseada em Perfil
* **Como um** Organizador, **eu quero** ver apenas os menus e funcionalidades relevantes ao meu perfil, **para que** eu possa acessar facilmente as ferramentas de gestão sem confusão.
* **Critérios de Aceite:**
    1. O botão "Cadastrar Evento" aparece apenas para usuários ORGANIZADOR e ADMIN.
    2. O menu de navegação mostra opções específicas baseadas no perfil do usuário.
    3. Usuários USUARIO veem apenas funcionalidades de participante (buscar eventos, ver inscrições).
    4. Usuários ADMIN têm acesso a funcionalidades administrativas (gerenciar organizadores).
    5. A interface mantém consistência visual independente do perfil.

#### História 4.4: Middleware de Autorização e Rotas Protegidas
* **Como um** Desenvolvedor, **eu quero** implementar middleware de autorização que proteja endpoints baseado no perfil do usuário, **para que** as regras de acesso sejam aplicadas consistentemente na API.
* **Critérios de Aceite:**
    1. Endpoints de criação de eventos requerem perfil ORGANIZADOR ou superior.
    2. Endpoints administrativos (promoção de usuários) requerem perfil ADMIN.
    3. Middleware verifica token JWT e perfil de usuário em rotas protegidas.
    4. Tentativas de acesso não autorizado retornam erro 403 com mensagem clara.
    5. Logs de auditoria registram tentativas de acesso não autorizado.