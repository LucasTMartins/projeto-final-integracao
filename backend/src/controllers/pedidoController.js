const pedidoService = require('../services/pedidoService');

async function listar(req, res, next) {
  try {
    const pedidos = await pedidoService.listar();
    res.json(pedidos);
  } catch (err) {
    next(err);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const pedido = await pedidoService.buscarPorId(req.params.id);
    res.json(pedido);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const pedido = await pedidoService.criar(req.body);
    res.status(201).json(pedido);
  } catch (err) {
    next(err);
  }
}

async function atualizarStatus(req, res, next) {
  try {
    const pedido = await pedidoService.atualizarStatus(req.params.id, req.body.status);
    res.json({ ...pedido, mensagem: 'Status atualizado com sucesso' });
  } catch (err) {
    next(err);
  }
}

async function exportar(req, res, next) {
  try {
    const { format } = req.query;
    const pedido = await pedidoService.buscarPorId(req.params.id);

    const payload = {
      id: pedido.id,
      cliente: pedido.cliente_nome,
      data: pedido.data ? new Date(pedido.data).toISOString().split('T')[0] : null,
      status: pedido.status,
      urgente: pedido.urgente,
      itens: pedido.itens.map((item) => ({
        produto: item.produto_descricao,
        quantidade: item.quantidade,
        valor_total: item.valor_total,
      })),
    };

    if (format === 'xml') {
      const { jsonParaXml } = require('../utils/translator');
      const xml = jsonParaXml(payload);
      res.set('Content-Type', 'application/xml');
      return res.send(xml);
    }

    res.json({ pedido: payload });
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, buscarPorId, criar, atualizarStatus, exportar };
