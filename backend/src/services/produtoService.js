const produtoRepository = require('../repositories/produtoRepository');

async function listar() {
  return produtoRepository.findAll();
}

async function buscarPorId(id) {
  const produto = await produtoRepository.findById(id);
  if (!produto) {
    const err = new Error('Produto não encontrado');
    err.status = 404;
    throw err;
  }
  return produto;
}

async function criar({ descricao, valor, estoque }) {
  if (!descricao || !descricao.trim()) {
    const err = new Error("Campo 'descricao' é obrigatório");
    err.status = 400;
    throw err;
  }
  if (!valor || Number(valor) <= 0) {
    const err = new Error("Campo 'valor' deve ser maior que zero");
    err.status = 400;
    throw err;
  }
  const estoqueNum = estoque !== undefined ? Number(estoque) : 0;
  if (estoqueNum < 0) {
    const err = new Error("Campo 'estoque' não pode ser negativo");
    err.status = 400;
    throw err;
  }
  return produtoRepository.create({ descricao: descricao.trim(), valor: Number(valor), estoque: estoqueNum });
}

async function atualizar(id, { descricao, valor, estoque }) {
  if (!descricao || !descricao.trim()) {
    const err = new Error("Campo 'descricao' é obrigatório");
    err.status = 400;
    throw err;
  }
  if (!valor || Number(valor) <= 0) {
    const err = new Error("Campo 'valor' deve ser maior que zero");
    err.status = 400;
    throw err;
  }
  const estoqueNum = estoque !== undefined ? Number(estoque) : 0;
  if (estoqueNum < 0) {
    const err = new Error("Campo 'estoque' não pode ser negativo");
    err.status = 400;
    throw err;
  }
  const produto = await produtoRepository.update(id, {
    descricao: descricao.trim(),
    valor: Number(valor),
    estoque: estoqueNum,
  });
  if (!produto) {
    const err = new Error('Produto não encontrado');
    err.status = 404;
    throw err;
  }
  return produto;
}

async function deletar(id) {
  const produto = await produtoRepository.remove(id);
  if (!produto) {
    const err = new Error('Produto não encontrado');
    err.status = 404;
    throw err;
  }
  return produto;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
