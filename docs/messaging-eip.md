# Mensageria e EIP

## Infraestrutura RabbitMQ

Executado via Docker na porta 5672 (AMQP) e 15672 (Management UI).

```
Exchange: pedidos (type: direct)
  ├── Binding: routing_key=normal → Queue: pedidos.normal
  └── Binding: routing_key=urgente → Queue: pedidos.urgente
```

### Inicialização das filas (src/config/rabbitmq.js)

```javascript
async function setupQueues(channel) {
  await channel.assertExchange('pedidos', 'direct', { durable: true });
  await channel.assertQueue('pedidos.normal',   { durable: true });
  await channel.assertQueue('pedidos.urgente',  { durable: true });
  await channel.bindQueue('pedidos.normal',  'pedidos', 'normal');
  await channel.bindQueue('pedidos.urgente', 'pedidos', 'urgente');
}
```

---

## Estrutura da Mensagem (Evento `pedido.criado`)

```json
{
  "pedidoId": 10,
  "clienteId": 5,
  "clienteNome": "João Silva",
  "valor": 450.00,
  "urgente": false,
  "itens": [
    { "idProduto": 1, "quantidade": 2, "valorTotal": 400.00 }
  ],
  "timestamp": "2026-06-10T16:00:00Z"
}
```

---

## Padrões EIP Implementados

### 1. Message Channel

**Padrão:** Filas como canais de mensagem dedicados por tipo de pedido.

**Implementação:** Duas filas no RabbitMQ — `pedidos.normal` e `pedidos.urgente`.

**Justificativa:** Isola o fluxo de pedidos urgentes para que possam ser processados com prioridade sem impactar a fila principal.

---

### 2. Content-Based Router

**Padrão:** Inspeciona o conteúdo da mensagem e a encaminha para o canal correto.

**Implementação:** `src/messaging/router.js`

```javascript
// src/messaging/router.js
async function rotear(channel, pedido) {
  const routingKey = pedido.urgente ? 'urgente' : 'normal';
  const payload = Buffer.from(JSON.stringify(pedido));
  channel.publish('pedidos', routingKey, payload, { persistent: true });
}
```

Chamado em `PedidoService.atualizarStatus()` quando `status === 'APROVADO'`.

---

### 3. Message Translator

**Padrão:** Transforma a representação da mensagem entre dois formatos incompatíveis.

**Implementação:** `src/utils/translator.js`

```javascript
const { Builder, parseStringPromise } = require('xml2js');

function jsonParaXml(pedidoObj) {
  const builder = new Builder({ rootName: 'pedido', xmldec: { version: '1.0', encoding: 'UTF-8' } });
  return builder.buildObject(pedidoObj);
}

async function xmlParaJson(xmlString) {
  const resultado = await parseStringPromise(xmlString, { explicitArray: false });
  return resultado.pedido;
}

module.exports = { jsonParaXml, xmlParaJson };
```

Usado no endpoint `GET /pedidos/:id/export?format=xml`.

---

## Consumers

Todos os consumers são iniciados junto com a aplicação em `src/app.js`.

### EstoqueConsumer (`src/consumers/estoqueConsumer.js`)

```javascript
// Escuta pedidos.normal E pedidos.urgente
// Para cada item do pedido: UPDATE produtos SET estoque = estoque - quantidade
```

### FaturamentoConsumer (`src/consumers/faturamentoConsumer.js`)

```javascript
// Escuta pedidos.normal E pedidos.urgente
// INSERT INTO notas_fiscais (id_pedido, valor_total) VALUES (...)
```

### NotificacaoConsumer (`src/consumers/notificacaoConsumer.js`)

```javascript
// Escuta pedidos.normal E pedidos.urgente
// INSERT INTO notificacoes (id_pedido, tipo, mensagem) VALUES (...)
// console.log('[NOTIFICACAO] E-mail simulado enviado para o cliente:', clienteNome)
```

---

## Fluxo Completo de Mensagem

```
PATCH /pedidos/10/status  { status: "APROVADO" }
         │
         ▼
PedidoService.atualizarStatus(10, 'APROVADO')
         │
         ├── UPDATE pedidos SET status='APROVADO' WHERE id=10
         │
         └── ContentBasedRouter.rotear(channel, pedidoPayload)
                  │
                  ├── pedido.urgente=false → publish('pedidos', 'normal', payload)
                  └── pedido.urgente=true  → publish('pedidos', 'urgente', payload)

RabbitMQ distribui a mensagem para os 3 consumers em paralelo:

EstoqueConsumer              FaturamentoConsumer         NotificacaoConsumer
      │                             │                          │
      ▼                             ▼                          ▼
UPDATE produtos            INSERT notas_fiscais         INSERT notificacoes
SET estoque = estoque - N  (id_pedido, valor)           (id_pedido, mensagem)
                                                        + log no console
```

---

## Resiliência (escopo acadêmico)

- Mensagens com `persistent: true` sobrevivem a reinicialização do RabbitMQ
- Consumers usam `ack` manual após processamento bem-sucedido
- Em caso de erro no consumer, mensagem volta para a fila (`nack` com `requeue: true`)
