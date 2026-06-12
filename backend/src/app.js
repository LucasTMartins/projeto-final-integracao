require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('apollo-server-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const { conectar } = require('./config/rabbitmq');
const estoqueConsumer = require('./consumers/estoqueConsumer');
const faturamentoConsumer = require('./consumers/faturamentoConsumer');
const notificacaoConsumer = require('./consumers/notificacaoConsumer');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

// Rotas REST
app.use('/api/v1/clientes', require('./routes/clientes'));
app.use('/api/v1/produtos', require('./routes/produtos'));
app.use('/api/v1/pedidos', require('./routes/pedidos'));
app.use('/api/v1/notificacoes', require('./routes/notificacoes'));
app.use('/api/v1/notas-fiscais', require('./routes/notasFiscais'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Gestão de Pedidos API', version: '1.0.0' },
    servers: [{ url: '/api/v1' }],
  },
  apis: ['./src/routes/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

async function iniciar() {
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: true,
  });
  await apolloServer.start();
  apolloServer.applyMiddleware({ app, path: '/graphql' });

  // errorHandler registrado após todas as rotas (REST + GraphQL)
  app.use(errorHandler);

  const channel = await conectar();
  await estoqueConsumer.iniciar(channel);
  await faturamentoConsumer.iniciar(channel);
  await notificacaoConsumer.iniciar(channel);

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`[Backend] Servidor rodando em http://localhost:${PORT}`);
    console.log(`[Backend] Swagger em http://localhost:${PORT}/api-docs`);
    console.log(`[Backend] GraphQL em http://localhost:${PORT}/graphql`);
  });
}

iniciar().catch((err) => {
  console.error('Falha ao iniciar servidor:', err.message);
  process.exit(1);
});

module.exports = app;
