const { Router } = require('express');
const notaFiscalRepository = require('../repositories/notaFiscalRepository');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notas Fiscais
 *   description: Notas fiscais geradas pelo consumer de faturamento
 */

/**
 * @swagger
 * /notas-fiscais:
 *   get:
 *     summary: Lista todas as notas fiscais
 *     tags: [Notas Fiscais]
 *     responses:
 *       200:
 *         description: Lista de notas fiscais
 */
router.get('/', async (req, res, next) => {
  try {
    const notas = await notaFiscalRepository.findAll();
    res.json(notas);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
