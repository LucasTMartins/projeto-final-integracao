const db = require('../config/db');

async function iniciar(channel) {
  for (const fila of ['notificacao.normal', 'notificacao.urgente']) {
    await channel.consume(fila, async (msg) => {
      if (!msg) return;
      try {
        const pedido = JSON.parse(msg.content.toString());
        const mensagem = `Pedido #${pedido.pedidoId} aprovado para ${pedido.clienteNome}`;
        console.log(`[NOTIFICACAO] E-mail simulado enviado: "${mensagem}"`);
        await db.query(
          'INSERT INTO notificacoes (id_pedido, tipo, mensagem) VALUES ($1, $2, $3)',
          [pedido.pedidoId, 'pedido_aprovado', mensagem]
        );
        channel.ack(msg);
      } catch (err) {
        console.error('[NotificacaoConsumer] Erro:', err.message);
        channel.nack(msg, false, true);
      }
    });
  }
  console.log('[NotificacaoConsumer] Ouvindo notificacao.normal e notificacao.urgente');
}

module.exports = { iniciar };
