# Arquitetura do Sistema

## Padrão Arquitetural

**Monólito Modular** com comunicação assíncrona via RabbitMQ.

Justificativa: projeto acadêmico com equipe pequena, prazo curto e execução local. Um monólito modular entrega todos os requisitos (REST, GraphQL, mensageria, EIP) sem a complexidade operacional de microserviços. Os módulos são separados logicamente (pastas independentes) e se comunicam via eventos, o que demonstra os conceitos de integração exigidos.

---

## Diagrama de Contexto (C4 Nível 1)

```
┌─────────────────────────────────────────────────────────┐
│                    USUÁRIO FINAL                         │
│              (navegador — React App)                     │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP/JSON
                        ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express)                 │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│   │Clientes  │ │Produtos  │ │Pedidos   │ │GraphQL   │  │
│   │  REST    │ │  REST    │ │  REST    │ │ Apollo   │  │
│   └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│                     │                                   │
│              ┌──────┴──────┐                            │
│              │  Publisher  │  (ao aprovar pedido)       │
│              └──────┬──────┘                            │
└─────────────────────│───────────────────────────────────┘
                      │ AMQP
                      ▼
┌─────────────────────────────────────────────────────────┐
│                   RabbitMQ                               │
│  ┌────────────────────┐  ┌──────────────────────┐       │
│  │  pedidos.normal    │  │   pedidos.urgente     │       │
│  └────────┬───────────┘  └──────────┬────────────┘      │
└───────────│──────────────────────────│──────────────────┘
            │                          │
            ▼                          ▼
┌───────────────────────────────────────────────────────┐
│         CONSUMERS (mesma aplicação Node.js)           │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │  Estoque    │  │ Faturamento  │  │ Notificação │  │
│  │  Consumer   │  │   Consumer   │  │  Consumer   │  │
│  └─────────────┘  └──────────────┘  └─────────────┘  │
└───────────────────────────────────────────────────────┘
            │               │                │
            ▼               ▼                ▼
┌─────────────────────────────────────────────────────────┐
│                   PostgreSQL                             │
│  clientes │ produtos │ pedidos │ item_pedido             │
│  notas_fiscais │ notificacoes                            │
└─────────────────────────────────────────────────────────┘
```

---

## Diagrama de Containers (C4 Nível 2)

```
┌─────────────────────────────────────────────────────────────────┐
│ Docker Compose (local)                                          │
│                                                                 │
│  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────┐  │
│  │   frontend      │   │    backend      │   │  rabbitmq   │  │
│  │  React + Vite   │   │ Node.js/Express │   │  :5672 AMQP │  │
│  │   porta 3000    │◄──┤   porta 4000    │──►│  :15672 UI  │  │
│  └─────────────────┘   └────────┬────────┘   └─────────────┘  │
│                                  │                              │
│                         ┌────────▼────────┐                    │
│                         │   postgresql    │                    │
│                         │   porta 5432    │                    │
│                         └─────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Camadas da Aplicação Backend

```
src/
├── routes/          ← Definição de rotas Express (camada de entrada HTTP)
├── controllers/     ← Recebe req/res, chama services, retorna resposta
├── services/        ← Regras de negócio, orquestração, publica em fila
├── repositories/    ← Acesso ao banco de dados (queries SQL com pg)
├── consumers/       ← Listeners RabbitMQ (estoque, faturamento, notificação)
├── graphql/         ← Schema SDL + resolvers Apollo Server
├── messaging/       ← Publisher, connection factory, Content-Based Router
├── utils/           ← Message Translator (JSON ↔ XML), helpers
└── config/          ← Variáveis de ambiente, conexão DB, conexão RabbitMQ
```

---

## EIP — Enterprise Integration Patterns Implementados

| Padrão | Onde | Descrição |
|---|---|---|
| **Message Channel** | `src/messaging/` | Filas `pedidos.normal` e `pedidos.urgente` no RabbitMQ |
| **Content-Based Router** | `src/messaging/router.js` | Roteia evento para fila normal ou urgente baseado em `pedido.urgente` |
| **Message Translator** | `src/utils/translator.js` | Converte objeto pedido de JSON para XML e vice-versa |

---

## Fluxo de Dados — Criação e Aprovação de Pedido

```
POST /pedidos
     │
     ▼
PedidoController.criar()
     │
     ▼
PedidoService.criar()
  ├── validar cliente existe
  ├── validar produtos existem
  ├── calcular valorTotal de cada item
  └── PedidoRepository.inserir()  ──► DB: pedidos + item_pedido
           │ status=PENDENTE

PATCH /pedidos/:id/status  { status: "APROVADO" }
     │
     ▼
PedidoService.atualizarStatus()
  ├── PedidoRepository.atualizarStatus()  ──► DB
  └── ContentBasedRouter.rotear(pedido)
           ├── pedido.urgente=true  → publica em pedidos.urgente
           └── pedido.urgente=false → publica em pedidos.normal

RabbitMQ entrega para consumers (paralelo):
  ├── EstoqueConsumer     → decrementa produto.estoque no DB
  ├── FaturamentoConsumer → insere nota_fiscal no DB
  └── NotificacaoConsumer → insere notificacao no DB + log no console
```

---

## Consistência de Dados

- Banco de dados: ACID (PostgreSQL com transações nos services)
- Mensageria: **eventual consistency** — os consumers processam de forma assíncrona
- Idempotência dos consumers: não implementada nesta versão (escopo acadêmico)
