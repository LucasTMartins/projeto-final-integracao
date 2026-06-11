// Fanout exchanges não usam routing key — passar '' como routingKey
function publicar(channel, exchange, payload) {
  const buffer = Buffer.from(JSON.stringify(payload));
  channel.publish(exchange, '', buffer, { persistent: true });
}

module.exports = { publicar };
