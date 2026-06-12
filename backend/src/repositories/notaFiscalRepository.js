const db = require('../config/db');

async function findAll() {
  const { rows } = await db.query(
    `SELECT nf.id, nf.id_pedido, nf.valor_total, nf.emitida_em
     FROM notas_fiscais nf
     ORDER BY nf.emitida_em DESC`
  );
  return rows;
}

module.exports = { findAll };
