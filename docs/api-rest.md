# API REST

Base URL: `http://localhost:4000/api/v1`

Documentação interativa: `http://localhost:4000/api-docs`

Todas as respostas usam `Content-Type: application/json`.

---

## Clientes

### GET /clientes
Retorna lista de todos os clientes.

**Response 200:**
```json
[
  { "id": 1, "nome": "João Silva", "created_at": "2026-06-10T14:00:00Z" }
]
```

---

### GET /clientes/:id
Retorna um cliente por ID.

**Response 200:**
```json
{ "id": 1, "nome": "João Silva", "created_at": "2026-06-10T14:00:00Z" }
```

**Response 404:**
```json
{ "erro": "Cliente não encontrado" }
```

---

### POST /clientes
Cadastra um novo cliente.

**Body:**
```json
{ "nome": "Maria Oliveira" }
```

**Response 201:**
```json
{ "id": 2, "nome": "Maria Oliveira", "created_at": "2026-06-10T15:00:00Z" }
```

**Response 400:**
```json
{ "erro": "Campo 'nome' é obrigatório" }
```

---

## Produtos

### GET /produtos
Retorna lista de produtos.

**Response 200:**
```json
[
  { "id": 1, "descricao": "Notebook Dell", "valor": 3500.00, "estoque": 10 }
]
```

---

### GET /produtos/:id
Retorna produto por ID.

---

### POST /produtos
Cadastra produto.

**Body:**
```json
{ "descricao": "Notebook Dell", "valor": 3500.00, "estoque": 10 }
```

**Response 201:**
```json
{ "id": 1, "descricao": "Notebook Dell", "valor": 3500.00, "estoque": 10 }
```

---

## Pedidos

### GET /pedidos
Retorna lista de pedidos com itens.

**Response 200:**
```json
[
  {
    "id": 1,
    "id_cliente": 1,
    "cliente_nome": "João Silva",
    "data": "2026-06-10T16:00:00Z",
    "status": "PENDENTE",
    "urgente": false,
    "itens": [
      { "id_produto": 1, "descricao": "Notebook Dell", "quantidade": 1, "valor_total": 3500.00 }
    ]
  }
]
```

---

### GET /pedidos/:id
Retorna pedido por ID.

---

### POST /pedidos
Registra novo pedido.

**Body:**
```json
{
  "id_cliente": 1,
  "urgente": false,
  "itens": [
    { "id_produto": 1, "quantidade": 2 }
  ]
}
```

**Response 201:**
```json
{
  "id": 1,
  "id_cliente": 1,
  "status": "PENDENTE",
  "urgente": false,
  "itens": [
    { "id_produto": 1, "quantidade": 2, "valor_total": 7000.00 }
  ]
}
```

---

### PATCH /pedidos/:id/status
Altera o status de um pedido. Quando status muda para `APROVADO`, publica evento na fila RabbitMQ.

**Body:**
```json
{ "status": "APROVADO" }
```

**Response 200:**
```json
{ "id": 1, "status": "APROVADO", "mensagem": "Evento publicado na fila" }
```

---

## Exportação

### GET /pedidos/:id/export?format=json
Retorna o pedido no formato JSON estruturado.

**Response 200:**
```json
{
  "pedido": {
    "id": 1,
    "cliente": "João Silva",
    "data": "2026-06-10",
    "status": "APROVADO",
    "itens": [
      { "produto": "Notebook Dell", "quantidade": 1, "valor_total": 3500.00 }
    ]
  }
}
```

---

### GET /pedidos/:id/export?format=xml
Retorna o pedido serializado em XML.

**Response 200** (`Content-Type: application/xml`):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<pedido>
  <id>1</id>
  <cliente>João Silva</cliente>
  <data>2026-06-10</data>
  <status>APROVADO</status>
  <itens>
    <item>
      <produto>Notebook Dell</produto>
      <quantidade>1</quantidade>
      <valor_total>3500.00</valor_total>
    </item>
  </itens>
</pedido>
```

---

## Tratamento de Erros

| Status | Situação |
|---|---|
| 400 | Validação de entrada falhou |
| 404 | Recurso não encontrado |
| 409 | Conflito (ex: estoque insuficiente) |
| 500 | Erro interno do servidor |

Formato padrão de erro:
```json
{ "erro": "Descrição do problema" }
```

---

## Versionamento

Prefixo `/api/v1` em todas as rotas. Versão futura usaria `/api/v2` em paralelo.
