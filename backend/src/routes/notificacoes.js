const { Router } = require('express');
const notificacaoRepository = require('../repositories/notificacaoRepository');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notificações
 *   description: Notificações geradas pelos consumers RabbitMQ
 */

/**
 * @swagger
 * /notificacoes:
 *   get:
 *     summary: Lista todas as notificações
 *     tags: [Notificações]
 *     responses:
 *       200:
 *         description: Lista de notificações
 */
router.get('/', async (req, res, next) => {
  try {
    const notificacoes = await notificacaoRepository.findAll();
    res.json(notificacoes);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
