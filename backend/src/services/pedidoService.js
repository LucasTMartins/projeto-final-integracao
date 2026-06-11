const db = require('../config/db');
const clienteRepository = require('../repositories/clienteRepository');
const produtoRepository = require('../repositories/produtoRepository');
const pedidoRepository = require('../repositories/pedidoRepository');
const itemPedidoRepository = require('../repositories/itemPedidoRepository');
const { getChannel } = require('../config/rabbitmq');
const { rotear } = require('../messaging/router');

async function listar() {
  const pedidos = await pedidoRepository.findAll();
  return Promise.all(pedidos.map(async (p) => ({
    ...p,
    itens: await itemPedidoRepository.findByPedidoId(p.id),
  })));
}

async function buscarPorId(id) {
  const pedido = await pedidoRepository.findById(id);
  if (!pedido) {
    const err = new Error('Pedido não encontrado');
    err.status = 404;
    throw err;
  }
  pedido.itens = await itemPedidoRepository.findByPedidoId(id);
  return pedido;
}

async function criar({ id_cliente, urgente, itens }) {
  if (!id_cliente) {
    const err = new Error("Campo 'id_cliente' é obrigatório");
    err.status = 400;
    throw err;
  }
  if (!itens || !Array.isArray(itens) || itens.length === 0) {
    const err = new Error("Campo 'itens' deve ser um array não vazio");
    err.status = 400;
    throw err;
  }

  const cliente = await clienteRepository.findById(id_cliente);
  if (!cliente) {
    const err = new Error('Cliente não encontrado');
    err.status = 404;
    throw err;
  }

  const produtos = await Promise.all(
    itens.map(async (item) => {
      const p = await produtoRepository.findById(item.id_produto);
      if (!p) {
        const err = new Error(`Produto ${item.id_produto} não encontrado`);
        err.status = 404;
        throw err;
      }
      return p;
    })
  );

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const pedido = await pedidoRepository.create(client, id_cliente, urgente);

    const itensCriados = [];
    for (let i = 0; i < itens.length; i++) {
      const { id_produto, quantidade } = itens[i];
      const valor_total = Number(produtos[i].valor) * Number(quantidade);
      const item = await itemPedidoRepository.create(client, pedido.id, id_produto, quantidade, valor_total);
      itensCriados.push({ ...item, produto_descricao: produtos[i].descricao });
    }

    await client.query('COMMIT');
    return { ...pedido, itens: itensCriados };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function atualizarStatus(id, status) {
  const statusValidos = ['PENDENTE', 'APROVADO', 'CANCELADO'];
  if (!statusValidos.includes(status)) {
    const err = new Error(`Status inválido. Use: ${statusValidos.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const pedido = await pedidoRepository.atualizarStatus(id, status);
  if (!pedido) {
    const err = new Error('Pedido não encontrado');
    err.status = 404;
    throw err;
  }

  if (status === 'APROVADO') {
    const pedidoCompleto = await pedidoRepository.findById(id);
    const itens = await itemPedidoRepository.findByPedidoId(id);
    const valorTotal = itens.reduce((sum, i) => sum + Number(i.valor_total), 0);

    const payload = {
      pedidoId: pedido.id,
      clienteId: pedidoCompleto.id_cliente,
      clienteNome: pedidoCompleto.cliente_nome,
      valor: valorTotal,
      urgente: pedido.urgente,
      itens: itens.map((i) => ({
        idProduto: i.id_produto,
        quantidade: i.quantidade,
        valorTotal: Number(i.valor_total),
      })),
      timestamp: new Date().toISOString(),
    };

    const channel = getChannel();
    rotear(channel, payload);
  }

  return pedido;
}

module.exports = { listar, buscarPorId, criar, atualizarStatus };
