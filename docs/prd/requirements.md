# Seção 2: Requisitos (Requirements)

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