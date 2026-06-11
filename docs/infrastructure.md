# Infraestrutura Local

Tudo roda localmente via Docker Compose. Nenhuma conta de cloud necessária.

---

## docker-compose.yml

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    container_name: pedidos_db
    environment:
      POSTGRES_USER: pedidos
      POSTGRES_PASSWORD: pedidos123
      POSTGRES_DB: pedidos_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/migrations:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U pedidos"]
      interval: 5s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management-alpine
    container_name: pedidos_mq
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    ports:
      - "5672:5672"
      - "15672:15672"
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    container_name: pedidos_backend
    depends_on:
      postgres:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
    environment:
      DATABASE_URL: postgres://pedidos:pedidos123@postgres:5432/pedidos_db
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
      PORT: 4000
      NODE_ENV: development
    ports:
      - "4000:4000"
    volumes:
      - ./backend/src:/app/src   # hot-reload em dev

  frontend:
    build: ./frontend
    container_name: pedidos_frontend
    depends_on:
      - backend
    environment:
      VITE_API_URL: http://localhost:4000/api/v1
      VITE_GRAPHQL_URL: http://localhost:4000/graphql
    ports:
      - "3000:3000"

volumes:
  postgres_data:
```

---

## Dockerfiles

### backend/Dockerfile

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 4000
CMD ["node", "src/app.js"]
```

### frontend/Dockerfile

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

---

## Como Executar

```bash
# 1. Clonar repositório
git clone <repo-url>
cd projeto-final-integracao

# 2. Subir todos os serviços
docker compose up --build

# 3. Verificar serviços rodando
# Frontend:     http://localhost:3000
# Backend REST: http://localhost:4000/api/v1
# Swagger:      http://localhost:4000/api-docs
# GraphQL:      http://localhost:4000/graphql
# RabbitMQ UI:  http://localhost:15672  (guest/guest)
```

---

## Desenvolvimento sem Docker (opcional)

Para desenvolvimento mais rápido, executar apenas Postgres e RabbitMQ no Docker e o Node.js/React diretamente:

```bash
# Sobe apenas infraestrutura
docker compose up postgres rabbitmq

# Backend (outra aba)
cd backend && npm install && npm run dev

# Frontend (outra aba)
cd frontend && npm install && npm run dev
```

### backend/.env.example

```
DATABASE_URL=postgres://pedidos:pedidos123@localhost:5432/pedidos_db
RABBITMQ_URL=amqp://guest:guest@localhost:5672
PORT=4000
NODE_ENV=development
```

---

## Estrutura do Repositório

```
projeto-final-integracao/
├── backend/
│   ├── src/
│   ├── migrations/
│   │   └── 001_init.sql
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── requirements.md
│   ├── architecture.md
│   ├── technology-stack.md
│   ├── database.md
│   ├── api-rest.md
│   ├── graphql.md
│   ├── messaging-eip.md
│   └── infrastructure.md
├── docker-compose.yml
└── README.md
```

---

## Observabilidade Local

| Recurso | URL | Credenciais |
|---|---|---|
| Swagger UI | http://localhost:4000/api-docs | — |
| GraphQL Playground | http://localhost:4000/graphql | — |
| RabbitMQ Management | http://localhost:15672 | guest / guest |
| Logs do backend | `docker compose logs -f backend` | — |
| Logs dos consumers | `docker compose logs -f backend` (mesmo processo) | — |
