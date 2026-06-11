// EIP: Content-Based Router
// Inspeciona pedido.urgente e publica no exchange fanout correto
const { publicar } = require('./publisher');

function rotear(channel, pedido) {
  const exchange = pedido.urgente
    ? 'exchange.pedidos.urgente'
    : 'exchange.pedidos.normal';
  publicar(channel, exchange, pedido);
  console.log(`[Content-Based Router] Pedido ${pedido.pedidoId} → ${exchange}`);
}

module.exports = { rotear };
