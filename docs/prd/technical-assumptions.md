# Seção 4: Premissas Técnicas (Technical Assumptions)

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