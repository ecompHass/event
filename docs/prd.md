# Plataforma de Eventos Cristãos - Product Requirements Document (PRD)

## Seção 1: Metas e Contexto de Fundo (Goals and Background Context)

#### Metas
* **Meta de Usuário (Organizador):** Prover uma ferramenta eficiente e de baixo custo que simplifique a gestão de eventos e melhore a experiência de check-in.
* **Meta de Usuário (Participante):** Oferecer um processo de inscrição rápido, sem atritos e sem taxas de conveniência.
* **Meta de Negócio:** Estabelecer uma plataforma autossustentável que se torne a solução padrão para eventos na comunidade de fé, facilitando a missão de engajamento e alcance.

#### Contexto de Fundo
Com base no Project Brief, este PRD detalha os requisitos para um MVP (Minimum Viable Product) de uma plataforma de gestão de participação. A solução foi concebida para resolver as falhas das plataformas atuais, que entram em conflito com os valores de inclusão e excelência das comunidades de fé, ao impor barreiras financeiras e oferecer ferramentas operacionais inadequadas. O foco do MVP é validar a hipótese de que um modelo sem taxas para participantes e com um check-in ultraeficiente irá gerar alta adoção e satisfação.

#### Change Log
| Data | Versão | Descrição | Autor |
| :--- | :--- | :--- | :--- |
| 28/08/2025 | 1.0 | Versão inicial do PRD | John (PM) |

## Seção 2: Requisitos (Requirements)

#### Funcionais (Functional)
* **FR1:** O sistema deve permitir que um Organizador crie uma conta para sua igreja/ministério.
* **FR2:** O sistema deve permitir que um Organizador crie e publique um evento, fornecendo informações essenciais (nome, data, local, descrição).
* **FR3:** O sistema deve permitir que um Organizador visualize uma lista simples dos participantes inscritos em seu evento.
* **FR4:** O sistema deve permitir que um Participante se inscreva em um evento publicado.
* **FR5:** Após a inscrição, o sistema deve enviar um ingresso com um QR Code único para o e-mail do Participante.
* **FR6:** O sistema deve fornecer ao Organizador uma interface móvel (via web) para escanear o QR Code do participante e registrar o check-in.
* **FR7:** O sistema deve oferecer aos usuários a opção de login/autenticação via método convencional (e-mail/senha) ou método sem senha (ex: link mágico).
* **FR8:** O processo de inscrição para o Participante deve ser isento de qualquer taxa de conveniência.

#### Não Funcionais (Non-Functional)
* **NFR1 (Performance):** A validação de um QR Code durante o check-in deve ser processada e confirmada em menos de 2 segundos.
* **NFR2 (Usabilidade):** O fluxo de inscrição para um novo participante deve ser simples o suficiente para ser concluído em menos de 60 segundos.
* **NFR3 (Compatibilidade):** A plataforma deve ser totalmente funcional nas versões mais recentes dos principais navegadores web (Chrome, Firefox, Safari, Edge) em desktops e dispositivos móveis.
* **NFR4 (Segurança):** Todos os dados do usuário devem ser armazenados e manuseados em conformidade com as diretrizes da LGPD.
* **NFR5 (Custo):** A arquitetura da solução deve ser otimizada para um baixo custo operacional, priorizando tecnologias serverless.

## Seção 3: Objetivos de Design da Interface de Usuário (User Interface Design Goals)

#### Visão Geral da Experiência do Usuário (UX Vision)
A experiência do usuário deve ser acolhedora, intuitiva e eficiente, refletindo os valores de organização e cuidado da comunidade. O design deve ser limpo e direto, eliminando qualquer atrito desnecessário para que tanto organizadores quanto participantes, independentemente de sua familiaridade com tecnologia, sintam-se confiantes e capazes de atingir seus objetivos rapidamente.

#### Paradigmas de Interação Chave
* **Minimalismo Focado:** Cada tela deve apresentar apenas as informações e ações essenciais para a tarefa em questão, evitando sobrecarga de informação.
* **Ações Guiadas:** O design utilizará botões e chamadas para ação (CTAs) claros para guiar o usuário de forma lógica através dos fluxos de criação de eventos e inscrição.
* **Feedback Imediato:** Toda ação do usuário (cliques, preenchimento de formulários) terá uma resposta visual imediata, confirmando que o sistema está respondendo.

#### Telas e Visões Essenciais (Core Screens and Views)
* **Para Participantes:** Página Inicial / Lista de Eventos, Detalhes do Evento, Inscrição / Checkout, Login, Painel do Usuário (para ver ingressos/QR Codes).
* **Para Organizadores:** Login, Painel do Organizador (com lista de seus eventos), Criar/Editar Evento, Lista de Inscritos do Evento, Interface da Câmera para Check-in (Scanner de QR Code).

#### Acessibilidade: WCAG AA
A plataforma terá como meta o nível de conformidade WCAG AA.

#### Identidade Visual (Branding)
(A ser definido) A identidade visual deverá transmitir sentimentos de confiança, comunidade e profissionalismo.

#### Dispositivos e Plataformas Alvo: Web Responsivo
A aplicação será uma plataforma web responsiva, totalmente funcional em desktops e dispositivos móveis.

## Seção 4: Premissas Técnicas (Technical Assumptions)

#### Estrutura do Repositório: Monorepo
O projeto será desenvolvido em um monorepo para facilitar o compartilhamento de código entre o frontend e o backend.

#### Arquitetura de Serviço: Monólito Modular
A arquitetura inicial será baseada em um Monólito Modular, conteinerizado para rodar no Kubernetes.

#### Requisitos de Testes: Testes Unitários + Integração
A estratégia de testes se concentrará em Testes Unitários e Testes de Integração para o MVP.

#### Premissas Adicionais
* **Stack Principal:** Ecossistema Javascript/TypeScript (React/Next.js + Node.js).
* **Infraestrutura:** Hospedagem em infraestrutura própria do cliente, utilizando o cluster Kubernetes (k8s) existente.
* **Banco de Dados:** Utilização do PostgreSQL.

## Seção 5: Lista de Épicos (Epic List)

* **Épico 1: Fundação & Acesso Essencial**
    * **Objetivo:** Estabelecer a fundação técnica do projeto no monorepo, configurar o ambiente para deployment no Kubernetes e implementar o sistema completo de criação de contas e login flexível para todos os usuários.
* **Épico 2: Gestão e Inscrição de Eventos**
    * **Objetivo:** Permitir que organizadores criem e publiquem eventos e que participantes possam se inscrever neles de forma simples e sem taxas, recebendo seu ingresso digital com QR Code.
* **Épico 3: Operação do Evento (Check-in)**
    * **Objetivo:** Entregar as ferramentas para o dia do evento, permitindo que os organizadores visualizem a lista de inscritos e gerenciem a entrada de forma rápida e organizada através do check-in via QR Code.

## Seção 6: Detalhes dos Épicos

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

## Seção 7: Relatório do Checklist de Validação

O PRD passou com sucesso na validação do checklist de PM. A estrutura está lógica, os requisitos são rastreáveis e o escopo do MVP está bem definido.
**Decisão Final:** **PRONTO PARA ARQUITETURA**.

## Seção 8: Próximos Passos

#### Prompt para a UX Expert (Sally)
> "Sally, por favor, revise o Project Brief (`docs/brief.md`) e este PRD (`docs/prd.md`). Com base nos Requisitos e nos Objetivos de Design da Interface, crie a **Especificação de UI/UX (`front-end-spec.md`)**, detalhando os fluxos de usuário, wireframes conceituais e a arquitetura da informação para o MVP."

#### Prompt para o Arquiteto (Winston)
> "Winston, por favor, revise o Project Brief (`docs/brief.md`) e este PRD (`docs/prd.md`). Com base nos Requisitos e, principalmente, nas Premissas Técnicas (uso de k8s, monorepo, stack Javascript), crie o **Documento de Arquitetura (`architecture.md`)**. O documento deve detalhar a estrutura do sistema, o design da API, o esquema do banco de dados e o plano de deployment para o MVP."