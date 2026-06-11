# Stack de Tecnologias

## Backend — Node.js + Express

| Pacote | Versão sugerida | Finalidade |
|---|---|---|
| `express` | ^4.19 | Framework HTTP |
| `pg` | ^8.12 | Driver PostgreSQL nativo |
| `amqplib` | ^0.10 | Cliente AMQP para RabbitMQ |
| `apollo-server-express` | ^3.13 | Servidor GraphQL integrado ao Express |
| `graphql` | ^16 | Runtime GraphQL |
| `xml2js` | ^0.6 | Serialização/deserialização XML (Message Translator) |
| `express-validator` | ^7 | Validação de entrada nas rotas |
| `swagger-ui-express` | ^5 | UI do Swagger no Express |
| `swagger-jsdoc` | ^6 | Geração do spec OpenAPI a partir de JSDoc |
| `dotenv` | ^16 | Carregamento de variáveis de ambiente |
| `cors` | ^2.8 | Habilitar CORS para o frontend |

### Estrutura de pastas do backend

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js           ← Pool de conexão pg
│   │   └── rabbitmq.js     ← Conexão e channel AMQP
│   ├── routes/
│   │   ├── clientes.js
│   │   ├── produtos.js
│   │   └── pedidos.js
│   ├── controllers/
│   │   ├── clienteController.js
│   │   ├── produtoController.js
│   │   └── pedidoController.js
│   ├── services/
│   │   ├── clienteService.js
│   │   ├── produtoService.js
│   │   └── pedidoService.js
│   ├── repositories/
│   │   ├── clienteRepository.js
│   │   ├── produtoRepository.js
│   │   └── pedidoRepository.js
│   ├── consumers/
│   │   ├── estoqueConsumer.js
│   │   ├── faturamentoConsumer.js
│   │   └── notificacaoConsumer.js
│   ├── messaging/
│   │   ├── publisher.js        ← publica na fila
│   │   └── router.js           ← Content-Based Router
│   ├── graphql/
│   │   ├── schema.js           ← type definitions SDL
│   │   └── resolvers.js
│   ├── utils/
│   │   └── translator.js       ← JSON ↔ XML (Message Translator)
│   └── app.js                  ← Express app + Apollo middleware
├── migrations/
│   └── 001_init.sql
├── .env.example
├── package.json
└── Dockerfile
```

---

## Frontend — React + Vite

| Pacote | Versão sugerida | Finalidade |
|---|---|---|
| `react` | ^18 | UI library |
| `react-dom` | ^18 | Renderização DOM |
| `vite` | ^5 | Dev server e build tool |
| `axios` | ^1.7 | Cliente HTTP para a API REST |
| `react-router-dom` | ^6 | Roteamento SPA |
| `@apollo/client` | ^3.10 | Cliente GraphQL |

### Páginas do frontend

| Rota | Descrição |
|---|---|
| `/clientes` | Listagem e cadastro de clientes |
| `/produtos` | Listagem e cadastro de produtos |
| `/pedidos` | Listagem e criação de pedidos |
| `/pedidos/:id` | Detalhe + ações (aprovar, exportar JSON, exportar XML) |
| `/graphql` | Playground simples para consulta via Apollo Client |

---

## Banco de Dados — PostgreSQL 16

Executado via Docker. Sem ORM — queries SQL diretas com o driver `pg` para demonstrar domínio de SQL.

---

## Mensageria — RabbitMQ 3 Management

| Porta | Uso |
|---|---|
| 5672 | AMQP (conexão da aplicação) |
| 15672 | Management UI (http://localhost:15672) |

Filas criadas na inicialização:
- `pedidos.normal`
- `pedidos.urgente`

---

## Ferramentas de Desenvolvimento Local

| Ferramenta | Finalidade |
|---|---|
| Docker + Docker Compose | Orquestração de todos os serviços locais |
| Swagger UI | Documentação interativa em `http://localhost:4000/api-docs` |
| RabbitMQ Management | Monitoramento de filas em `http://localhost:15672` |
| Postman / Bruno | Teste manual dos endpoints REST |

---

## Versões mínimas requeridas

| Ferramenta | Versão mínima |
|---|---|
| Node.js | 20 LTS |
| Docker | 24 |
| Docker Compose | v2 |
| npm | 10 |
