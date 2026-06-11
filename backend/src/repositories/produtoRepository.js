const db = require('../config/db');

async function findAll() {
  const { rows } = await db.query('SELECT * FROM produtos ORDER BY id');
  return rows;
}

async function findById(id) {
  const { rows } = await db.query('SELECT * FROM produtos WHERE id = $1', [id]);
  return rows[0] || null;
}

async function create({ descricao, valor, estoque }) {
  const { rows } = await db.query(
    'INSERT INTO produtos (descricao, valor, estoque) VALUES ($1, $2, $3) RETURNING *',
    [descricao, valor, estoque]
  );
  return rows[0];
}

async function decrementarEstoque(id, quantidade) {
  await db.query(
    'UPDATE produtos SET estoque = estoque - $1 WHERE id = $2',
    [quantidade, id]
  );
}

module.exports = { findAll, findById, create, decrementarEstoque };
