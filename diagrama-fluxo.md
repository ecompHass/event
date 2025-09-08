```mermaid
graph TD
    subgraph Jornada do Organizador
        A1(Organizador) --> A2["Cria Perfil da Igreja/Ministério"];
        A2 --> A3["Cria a Página do Evento"];
        A3 --> A4["Gerencia Tipos de Ingressos (lotes, preços)"];
        A4 --> P[Plataforma e-vent];
        P --> A5["Dashboard de Controle"];
        A5 --> A1;
        A6["Realiza Check-in via QR Code"];
        A3 --> A6;
    end

    subgraph Jornada do Participante
        B1(Participante) --> B2["Cadastro/Login Rápido"];
        B2 --> B3["Busca e Descobre Eventos"];
        B3 --> B4["Acessa Página do Evento"];
        B4 --> B5["Compra Ingresso (Pix/Cartão)"];
        B5 --> P;
        P --> B6["Acessa &quot;Meus Ingressos&quot; com QR Code"];
        B6 --> A6;
        B3 --> B7["Favorita Organizadores"];
        B7 --> B3;
    end

    subgraph Jornada do Administrador
        C1(Administrador) --> C2["Gerencia Organizadores (Cria, Edita, Aprova)"];
        C2 --> A1;
        C1 --> C3["Modera Conteúdo (Eventos)"];
        C1 --> C4["Visualiza Dashboard Geral"];
    end

    style P fill:#f9f,stroke:#333,stroke-width:2px
```