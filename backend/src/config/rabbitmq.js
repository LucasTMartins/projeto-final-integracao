const amqp = require('amqplib');

let channel = null;

async function conectar() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  channel = await conn.createChannel();

  // 2 fanout exchanges — um por nível de urgência (EIP: Message Channel)
  await channel.assertExchange('exchange.pedidos.normal', 'fanout', { durable: true });
  await channel.assertExchange('exchange.pedidos.urgente', 'fanout', { durable: true });

  // 6 filas dedicadas — uma por (consumer × urgência)
  const filas = [
    'estoque.normal', 'faturamento.normal', 'notificacao.normal',
    'estoque.urgente', 'faturamento.urgente', 'notificacao.urgente',
  ];
  for (const fila of filas) {
    await channel.assertQueue(fila, { durable: true });
  }

  // Bind: exchange.pedidos.normal → 3 filas normais
  await channel.bindQueue('estoque.normal',     'exchange.pedidos.normal', '');
  await channel.bindQueue('faturamento.normal', 'exchange.pedidos.normal', '');
  await channel.bindQueue('notificacao.normal', 'exchange.pedidos.normal', '');

  // Bind: exchange.pedidos.urgente → 3 filas urgentes
  await channel.bindQueue('estoque.urgente',     'exchange.pedidos.urgente', '');
  await channel.bindQueue('faturamento.urgente', 'exchange.pedidos.urgente', '');
  await channel.bindQueue('notificacao.urgente', 'exchange.pedidos.urgente', '');

  console.log('[RabbitMQ] Conectado — 2 exchanges fanout, 6 filas dedicadas');
  return channel;
}

function getChannel() {
  return channel;
}

module.exports = { conectar, getChannel };
