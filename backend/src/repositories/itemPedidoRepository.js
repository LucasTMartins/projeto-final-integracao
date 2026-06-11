const db = require('../config/db');

async function create(client, id_pedido, id_produto, quantidade, valor_total) {
  const { rows } = await client.query(
    `INSERT INTO item_pedido (id_pedido, id_produto, quantidade, valor_total)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [id_pedido, id_produto, quantidade, valor_total]
  );
  return rows[0];
}

async function findByPedidoId(id_pedido) {
  const { rows } = await db.query(
    `SELECT ip.*, pr.descricao AS produto_descricao, pr.valor AS produto_valor
     FROM item_pedido ip
     JOIN produtos pr ON pr.id = ip.id_produto
     WHERE ip.id_pedido = $1`,
    [id_pedido]
  );
  return rows;
}

module.exports = { create, findByPedidoId };
