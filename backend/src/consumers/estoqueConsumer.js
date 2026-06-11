const produtoRepository = require('../repositories/produtoRepository');

async function iniciar(channel) {
  for (const fila of ['estoque.normal', 'estoque.urgente']) {
    await channel.consume(fila, async (msg) => {
      if (!msg) return;
      try {
        const pedido = JSON.parse(msg.content.toString());
        console.log(`[EstoqueConsumer] Processando pedido ${pedido.pedidoId} (fila: ${fila})`);
        for (const item of pedido.itens) {
          await produtoRepository.decrementarEstoque(item.idProduto, item.quantidade);
          console.log(`[EstoqueConsumer] Produto ${item.idProduto}: estoque -${item.quantidade}`);
        }
        channel.ack(msg);
      } catch (err) {
        console.error('[EstoqueConsumer] Erro:', err.message);
        channel.nack(msg, false, true);
      }
    });
  }
  console.log('[EstoqueConsumer] Ouvindo estoque.normal e estoque.urgente');
}

module.exports = { iniciar };
