const produtoService = require('../services/produtoService');

async function listar(req, res, next) {
  try {
    const produtos = await produtoService.listar();
    res.json(produtos);
  } catch (err) {
    next(err);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const produto = await produtoService.buscarPorId(req.params.id);
    res.json(produto);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const produto = await produtoService.criar(req.body);
    res.status(201).json(produto);
  } catch (err) {
    next(err);
  }
}

async function atualizar(req, res, next) {
  try {
    const produto = await produtoService.atualizar(req.params.id, req.body);
    res.json(produto);
  } catch (err) {
    next(err);
  }
}

async function deletar(req, res, next) {
  try {
    await produtoService.deletar(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
