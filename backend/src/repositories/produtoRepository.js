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

async function update(id, { descricao, valor, estoque }) {
  const { rows } = await db.query(
    'UPDATE produtos SET descricao=$1, valor=$2, estoque=$3 WHERE id=$4 RETURNING *',
    [descricao, valor, estoque, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rows } = await db.query(
    'DELETE FROM produtos WHERE id=$1 RETURNING *',
    [id]
  );
  return rows[0] || null;
}

module.exports = { findAll, findById, create, decrementarEstoque, update, remove };
