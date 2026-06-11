const clienteRepository = require('../repositories/clienteRepository');

async function listar() {
  return clienteRepository.findAll();
}

async function buscarPorId(id) {
  const cliente = await clienteRepository.findById(id);
  if (!cliente) {
    const err = new Error('Cliente não encontrado');
    err.status = 404;
    throw err;
  }
  return cliente;
}

async function criar(nome) {
  if (!nome || !nome.trim()) {
    const err = new Error("Campo 'nome' é obrigatório");
    err.status = 400;
    throw err;
  }
  return clienteRepository.create(nome.trim());
}

module.exports = { listar, buscarPorId, criar };
