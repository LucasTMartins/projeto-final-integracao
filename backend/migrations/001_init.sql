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
    id_pedido   INT            NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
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
