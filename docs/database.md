# Modelo de Banco de Dados

## Modelo Relacional

```
┌──────────────────┐         ┌──────────────────────┐
│    clientes      │         │      pedidos          │
│──────────────────│         │──────────────────────│
│ id          SERIAL PK      │ id           SERIAL PK│
│ nome        VARCHAR(100)   │ id_cliente   INT FK──►clientes.id
│ created_at  TIMESTAMP      │ data         TIMESTAMP│
└──────────────────┘         │ status       VARCHAR(20) DEFAULT 'PENDENTE'
                             │ urgente      BOOLEAN DEFAULT false
                             │ created_at   TIMESTAMP
                             └──────┬───────────────┘
                                    │
                             ┌──────▼───────────────┐
                             │    item_pedido        │
                             │──────────────────────│
                             │ id            SERIAL PK
                             │ id_pedido     INT FK──►pedidos.id
                             │ id_produto    INT FK──►produtos.id
                             │ quantidade    INT
                             │ valor_total   NUMERIC(10,2)
                             └──────────────────────┘

┌──────────────────────────┐
│        produtos          │
│──────────────────────────│
│ id          SERIAL PK    │
│ descricao   VARCHAR(200) │
│ valor       NUMERIC(10,2)│
│ estoque     INT DEFAULT 0│
│ created_at  TIMESTAMP    │
└──────────────────────────┘

┌──────────────────────────┐
│      notas_fiscais       │
│──────────────────────────│
│ id          SERIAL PK    │
│ id_pedido   INT FK──►pedidos.id
│ valor_total NUMERIC(10,2)│
│ emitida_em  TIMESTAMP    │
└──────────────────────────┘

┌──────────────────────────┐
│      notificacoes        │
│──────────────────────────│
│ id          SERIAL PK    │
│ id_pedido   INT           │
│ tipo        VARCHAR(50)  │
│ mensagem    TEXT          │
│ criada_em   TIMESTAMP    │
└──────────────────────────┘
```

---

## Script de Migração

```sql
-- migrations/001_init.sql

CREATE TABLE IF NOT EXISTS clientes (
    id         SERIAL PRIMARY KEY,
    nome       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP    DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produtos (
    id         SERIAL PRIMARY KEY,
    descricao  VARCHAR(200)   NOT NULL,
    valor      NUMERIC(10, 2) NOT NULL CHECK (valor > 0),
    estoque    INT            NOT NULL DEFAULT 0 CHECK (estoque >= 0),
    created_at TIMESTAMP      DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedidos (
    id         SERIAL PRIMARY KEY,
    id_cliente INT            NOT NULL REFERENCES clientes(id),
    data       TIMESTAMP      DEFAULT NOW(),
    status     VARCHAR(20)    NOT NULL DEFAULT 'PENDENTE'
                              CHECK (status IN ('PENDENTE', 'APROVADO', 'CANCELADO')),
    urgente    BOOLEAN        NOT NULL DEFAULT false,
    created_at TIMESTAMP      DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS item_pedido (
    id          SERIAL PRIMARY KEY,
    id_pedido   INT            NOT NULL REFERENCES pedidos(id)  ON DELETE CASCADE,
    id_produto  INT            NOT NULL REFERENCES produtos(id),
    quantidade  INT            NOT NULL CHECK (quantidade > 0),
    valor_total NUMERIC(10, 2) NOT NULL CHECK (valor_total > 0)
);

CREATE TABLE IF NOT EXISTS notas_fiscais (
    id          SERIAL PRIMARY KEY,
    id_pedido   INT            NOT NULL REFERENCES pedidos(id),
    valor_total NUMERIC(10, 2) NOT NULL,
    emitida_em  TIMESTAMP      DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notificacoes (
    id         SERIAL PRIMARY KEY,
    id_pedido  INT          NOT NULL,
    tipo       VARCHAR(50)  NOT NULL,
    mensagem   TEXT         NOT NULL,
    criada_em  TIMESTAMP    DEFAULT NOW()
);
```

---

## Notas de Design

- Sem ORM — queries SQL diretas para demonstrar conhecimento de SQL nas avaliações.
- `status` usa CHECK constraint para garantir integridade sem enum customizado.
- `urgente` booleano é o discriminador do **Content-Based Router** EIP.
- `notas_fiscais` e `notificacoes` representam os sistemas downstream que consomem eventos do RabbitMQ.
- `ON DELETE CASCADE` em `item_pedido` para simplificação; em produção seria soft-delete.
