const db = require('../config/db');

async function findAll() {
  const { rows } = await db.query(
    `SELECT n.id, n.id_pedido, n.tipo, n.mensagem, n.criada_em
     FROM notificacoes n
     ORDER BY n.criada_em DESC`
  );
  return rows;
}

module.exports = { findAll };
