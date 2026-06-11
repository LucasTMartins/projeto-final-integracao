const db = require('../config/db');

async function findAll() {
  const { rows } = await db.query('SELECT * FROM clientes ORDER BY id');
  return rows;
}

async function findById(id) {
  const { rows } = await db.query('SELECT * FROM clientes WHERE id = $1', [id]);
  return rows[0] || null;
}

async function create(nome) {
  const { rows } = await db.query(
    'INSERT INTO clientes (nome) VALUES ($1) RETURNING *',
    [nome]
  );
  return rows[0];
}

module.exports = { findAll, findById, create };
