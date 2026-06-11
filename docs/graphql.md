# API GraphQL

Endpoint: `http://localhost:4000/graphql`

Implementação: **Apollo Server 3** integrado ao Express via `apollo-server-express`.

Playground disponível no mesmo endpoint em modo de desenvolvimento.

---

## Schema SDL

```graphql
type Cliente {
  id: ID!
  nome: String!
}

type Produto {
  id: ID!
  descricao: String!
  valor: Float!
  estoque: Int!
}

type ItemPedido {
  produto: Produto!
  quantidade: Int!
  valorTotal: Float!
}

type Pedido {
  id: ID!
  cliente: Cliente!
  data: String!
  status: String!
  urgente: Boolean!
  itens: [ItemPedido!]!
  valorTotal: Float!
}

type Query {
  pedidos: [Pedido!]!
  pedido(id: ID!): Pedido
  clientes: [Cliente!]!
  produtos: [Produto!]!
}

input ItemPedidoInput {
  idProduto: ID!
  quantidade: Int!
}

input CriarPedidoInput {
  idCliente: ID!
  urgente: Boolean
  itens: [ItemPedidoInput!]!
}

type Mutation {
  criarPedido(input: CriarPedidoInput!): Pedido!
  atualizarStatusPedido(id: ID!, status: String!): Pedido!
}
```

---

## Queries de Exemplo

### Listar pedidos com detalhes completos

```graphql
query {
  pedidos {
    id
    cliente {
      nome
    }
    status
    urgente
    valorTotal
    itens {
      produto {
        descricao
      }
      quantidade
      valorTotal
    }
  }
}
```

### Buscar pedido específico

```graphql
query {
  pedido(id: "1") {
    id
    cliente { nome }
    status
    itens {
      produto { descricao valor }
      quantidade
    }
  }
}
```

---

## Mutations de Exemplo

### Criar pedido

```graphql
mutation {
  criarPedido(input: {
    idCliente: "1"
    urgente: false
    itens: [
      { idProduto: "1", quantidade: 2 }
    ]
  }) {
    id
    status
    valorTotal
  }
}
```

### Atualizar status

```graphql
mutation {
  atualizarStatusPedido(id: "1", status: "APROVADO") {
    id
    status
  }
}
```

---

## Resolvers — Estrutura

```javascript
// src/graphql/resolvers.js

const resolvers = {
  Query: {
    pedidos: () => pedidoRepository.findAll(),
    pedido: (_, { id }) => pedidoRepository.findById(id),
    clientes: () => clienteRepository.findAll(),
    produtos: () => produtoRepository.findAll(),
  },
  Pedido: {
    cliente: (pedido) => clienteRepository.findById(pedido.id_cliente),
    itens: (pedido) => itemPedidoRepository.findByPedido(pedido.id),
    valorTotal: (pedido) => pedido.itens?.reduce((s, i) => s + i.valor_total, 0),
  },
  ItemPedido: {
    produto: (item) => produtoRepository.findById(item.id_produto),
  },
  Mutation: {
    criarPedido: (_, { input }) => pedidoService.criar(input),
    atualizarStatusPedido: (_, { id, status }) =>
      pedidoService.atualizarStatus(id, status),
  },
};
```

---

## Notas de Implementação

- Os resolvers reutilizam os mesmos `repositories` e `services` da API REST — sem duplicação de lógica.
- O campo `valorTotal` em `Pedido` é calculado no resolver (campo computado), não armazenado em banco.
- Apollo Server 3 expõe o GraphQL Playground automaticamente em `NODE_ENV=development`.
