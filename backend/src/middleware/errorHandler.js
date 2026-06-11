function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status === 500 ? 'Erro interno do servidor' : err.message;
  if (status === 500) console.error('[Erro]', err);
  res.status(status).json({ erro: message });
}

module.exports = errorHandler;
