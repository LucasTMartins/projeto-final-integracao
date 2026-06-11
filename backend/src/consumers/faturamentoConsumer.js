const db = require('../config/db');

async function iniciar(channel) {
  for (const fila of ['faturamento.normal', 'faturamento.urgente']) {
    await channel.consume(fila, async (msg) => {
      if (!msg) return;
      try {
        const pedido = JSON.parse(msg.content.toString());
        console.log(`[FaturamentoConsumer] Gerando nota fiscal para pedido ${pedido.pedidoId}`);
        await db.query(
          'INSERT INTO notas_fiscais (id_pedido, valor_total) VALUES ($1, $2)',
          [pedido.pedidoId, pedido.valor]
        );
        console.log(`[FaturamentoConsumer] Nota fiscal gerada — pedido ${pedido.pedidoId}, valor R$ ${pedido.valor}`);
        channel.ack(msg);
      } catch (err) {
        console.error('[FaturamentoConsumer] Erro:', err.message);
        channel.nack(msg, false, true);
      }
    });
  }
  console.log('[FaturamentoConsumer] Ouvindo faturamento.normal e faturamento.urgente');
}

module.exports = { iniciar };
