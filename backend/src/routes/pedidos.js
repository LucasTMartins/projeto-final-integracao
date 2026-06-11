const { Router } = require('express');
const ctrl = require('../controllers/pedidoController');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Gerenciamento de pedidos
 */

/**
 * @swagger
 * /pedidos:
 *   get:
 *     summary: Lista todos os pedidos com itens
 *     tags: [Pedidos]
 *     responses:
 *       200:
 *         description: Lista de pedidos
 */
router.get('/', ctrl.listar);

/**
 * @swagger
 * /pedidos/{id}:
 *   get:
 *     summary: Busca pedido por ID
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados do pedido
 *       404:
 *         description: Pedido não encontrado
 */
router.get('/:id', ctrl.buscarPorId);

/**
 * @swagger
 * /pedidos:
 *   post:
 *     summary: Cria novo pedido
 *     tags: [Pedidos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id_cliente, itens]
 *             properties:
 *               id_cliente:
 *                 type: integer
 *               urgente:
 *                 type: boolean
 *                 default: false
 *               itens:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [id_produto, quantidade]
 *                   properties:
 *                     id_produto:
 *                       type: integer
 *                     quantidade:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Pedido criado
 *       400:
 *         description: Dados inválidos
 *       404:
 *         description: Cliente ou produto não encontrado
 */
router.post('/', ctrl.criar);

/**
 * @swagger
 * /pedidos/{id}/status:
 *   patch:
 *     summary: Atualiza status do pedido
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDENTE, APROVADO, CANCELADO]
 *     responses:
 *       200:
 *         description: Status atualizado; se APROVADO, evento publicado na fila
 *       400:
 *         description: Status inválido
 *       404:
 *         description: Pedido não encontrado
 */
router.patch('/:id/status', ctrl.atualizarStatus);

/**
 * @swagger
 * /pedidos/{id}/export:
 *   get:
 *     summary: Exporta pedido em JSON ou XML
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [json, xml]
 *         default: json
 *     responses:
 *       200:
 *         description: Pedido exportado no formato solicitado
 *       404:
 *         description: Pedido não encontrado
 */
router.get('/:id/export', ctrl.exportar);

module.exports = router;
