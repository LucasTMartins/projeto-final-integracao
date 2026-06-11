const clienteRepository = require('../repositories/clienteRepository');
const produtoRepository = require('../repositories/produtoRepository');
const pedidoRepository = require('../repositories/pedidoRepository');
const itemPedidoRepository = require('../repositories/itemPedidoRepository');
const pedidoService = require('../services/pedidoService');

const resolvers = {
  Query: {
    pedidos: () => pedidoRepository.findAll(),
    pedido: (_, { id }) => pedidoRepository.findById(id),
    clientes: () => clienteRepository.findAll(),
    produtos: () => produtoRepository.findAll(),
  },

  Pedido: {
    cliente: (pedido) => clienteRepository.findById(pedido.id_cliente),
    itens: (pedido) => itemPedidoRepository.findByPedidoId(pedido.id),
    valorTotal: async (pedido) => {
      const itens = await itemPedidoRepository.findByPedidoId(pedido.id);
      return itens.reduce((sum, i) => sum + Number(i.valor_total), 0);
    },
    data: (pedido) => pedido.data ? new Date(pedido.data).toISOString() : null,
  },

  ItemPedido: {
    produto: (item) => produtoRepository.findById(item.id_produto),
    valorTotal: (item) => Number(item.valor_total),
  },

  Mutation: {
    criarPedido: (_, { input }) =>
      pedidoService.criar({
        id_cliente: input.idCliente,
        urgente: input.urgente,
        itens: input.itens.map((i) => ({
          id_produto: i.idProduto,
          quantidade: i.quantidade,
        })),
      }),

    atualizarStatusPedido: async (_, { id, status }) => {
      await pedidoService.atualizarStatus(id, status);
      return pedidoRepository.findById(id);
    },
  },
};

module.exports = resolvers;
