const clienteService = require('../services/clienteService');

async function listar(req, res, next) {
  try {
    const clientes = await clienteService.listar();
    res.json(clientes);
  } catch (err) {
    next(err);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const cliente = await clienteService.buscarPorId(req.params.id);
    res.json(cliente);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const cliente = await clienteService.criar(req.body.nome);
    res.status(201).json(cliente);
  } catch (err) {
    next(err);
  }
}

async function atualizar(req, res, next) {
  try {
    const cliente = await clienteService.atualizar(req.params.id, req.body.nome);
    res.json(cliente);
  } catch (err) {
    next(err);
  }
}

async function deletar(req, res, next) {
  try {
    await clienteService.deletar(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
