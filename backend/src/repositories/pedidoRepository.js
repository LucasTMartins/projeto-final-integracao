const db = require('../config/db');

async function findAll() {
  const { rows } = await db.query(`
    SELECT p.*, c.nome AS cliente_nome
    FROM pedidos p
    JOIN clientes c ON c.id = p.id_cliente
    ORDER BY p.id
  `);
  return rows;
}

async function findById(id) {
  const { rows } = await db.query(
    `SELECT p.*, c.nome AS cliente_nome
     FROM pedidos p
     JOIN clientes c ON c.id = p.id_cliente
     WHERE p.id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function create(client, id_cliente, urgente) {
  const { rows } = await client.query(
    'INSERT INTO pedidos (id_cliente, urgente) VALUES ($1, $2) RETURNING *',
    [id_cliente, urgente ?? false]
  );
  return rows[0];
}

async function atualizarStatus(id, status) {
  const { rows } = await db.query(
    'UPDATE pedidos SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );
  return rows[0] || null;
}

module.exports = { findAll, findById, create, atualizarStatus };
