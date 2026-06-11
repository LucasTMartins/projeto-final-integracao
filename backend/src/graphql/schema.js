const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type Cliente {
    id: ID!
    nome: String!
    created_at: String
  }

  type Produto {
    id: ID!
    descricao: String!
    valor: Float!
    estoque: Int!
  }

  type ItemPedido {
    id: ID!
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
`;

module.exports = typeDefs;
