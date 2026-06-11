# Projeto Final Integrador — Gestão de Pedidos Online

Ecossistema integrado de aplicações para gerenciamento de pedidos, demonstrando integração por banco de dados, API REST, mensageria, GraphQL, JSON/XML e EIP.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js 20 + Express |
| Banco de Dados | PostgreSQL 16 |
| Mensageria | RabbitMQ 3 |
| GraphQL | Apollo Server 3 |

## Como executar

```bash
docker compose up --build
```

| Serviço | URL |
|---|---|
| Frontend | http://localhost:3000 |
| API REST | http://localhost:4000/api/v1 |
| Swagger | http://localhost:4000/api-docs |
| GraphQL | http://localhost:4000/graphql |
| RabbitMQ UI | http://localhost:15672 (guest/guest) |

## Documentação

| Documento | Descrição |
|---|---|
| [requirements.md](docs/requirements.md) | Requisitos funcionais, não funcionais e regras de negócio |
| [architecture.md](docs/architecture.md) | Diagrama de arquitetura e fluxos de dados |
| [database.md](docs/database.md) | Modelo relacional e script de migração |
| [api-rest.md](docs/api-rest.md) | Endpoints REST com exemplos de request/response |
| [graphql.md](docs/graphql.md) | Schema SDL, queries e mutations |
| [messaging-eip.md](docs/messaging-eip.md) | Filas RabbitMQ e 3 padrões EIP implementados |
| [technology-stack.md](docs/technology-stack.md) | Pacotes, versões e estrutura de pastas |
| [infrastructure.md](docs/infrastructure.md) | Docker Compose e instruções de execução |

## EIP Implementados

| Padrão | Arquivo | Descrição |
|---|---|---|
| Message Channel | `src/config/rabbitmq.js` | Filas `pedidos.normal` e `pedidos.urgente` |
| Content-Based Router | `src/messaging/router.js` | Roteia pedido urgente/normal para fila correta |
| Message Translator | `src/utils/translator.js` | Converte payload JSON ↔ XML |
