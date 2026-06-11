# Requisitos e Escopo

## Atores

| Ator | Descrição |
|---|---|
| Usuário Final | Acessa o frontend React para gerenciar clientes, produtos e pedidos |
| Sistema de Faturamento | Consumer RabbitMQ — gera notas fiscais simuladas a partir de pedidos |
| Sistema de Notificações | Consumer RabbitMQ — registra logs de notificação simulados |
| Sistema de Estoque | Consumer RabbitMQ — decrementa estoque após pedido criado |

---

## Requisitos Funcionais

### RF-01 — Sistema de Clientes
- Cadastrar cliente (nome)
- Consultar lista de clientes
- Consultar cliente por ID

### RF-02 — Sistema de Produtos
- Cadastrar produto (descrição, valor, quantidade em estoque)
- Consultar lista de produtos
- Consultar produto por ID

### RF-03 — Sistema de Pedidos
- Registrar pedido com um ou mais itens
- Consultar lista de pedidos
- Consultar pedido por ID
- Alterar status do pedido (PENDENTE → APROVADO → CANCELADO)
- Ao criar pedido: publicar evento assíncrono na fila RabbitMQ

### RF-04 — Sistema de Faturamento
- Consumir evento `pedido.criado` da fila
- Gerar nota fiscal simulada (registro em banco)

### RF-05 — Sistema de Notificações
- Consumir evento `pedido.criado`
- Registrar notificação em log (arquivo e/ou tabela no banco)

### RF-06 — Atualização de Estoque
- Consumir evento `pedido.criado`
- Decrementar quantidade em estoque dos produtos do pedido

### RF-07 — API GraphQL
- Query: listar pedidos com cliente, valor e itens
- Mutation: criar pedido

### RF-08 — Exportação de Dados
- Exportar pedido em formato JSON
- Exportar pedido em formato XML

### RF-09 — EIP (Enterprise Integration Patterns)
- **Message Channel:** filas RabbitMQ (`pedidos.normal`, `pedidos.urgente`)
- **Content-Based Router:** rotear pedido para fila normal ou urgente conforme campo `urgente`
- **Message Translator:** converter payload JSON ↔ XML

---

## Requisitos Não Funcionais

| ID | Requisito |
|---|---|
| RNF-01 | Arquitetura em camadas (routes → controllers → services → repositories) |
| RNF-02 | Respostas da API REST sempre em JSON |
| RNF-03 | Tratamento de erros com status HTTP adequado e mensagem descritiva |
| RNF-04 | Validação de entrada nas rotas (campos obrigatórios, tipos) |
| RNF-05 | Documentação da API via Swagger (OpenAPI 3.0) |
| RNF-06 | Versionamento com Git |
| RNF-07 | Ambiente local 100% executável via Docker Compose |
| RNF-08 | Envio de mensagens à fila deve ser assíncrono (não bloqueia a resposta HTTP) |

---

## Regras de Negócio

| ID | Regra |
|---|---|
| RN-01 | Um pedido deve referenciar um cliente existente |
| RN-02 | Cada item do pedido deve referenciar um produto existente |
| RN-03 | `valorTotal` do item = produto.valor × quantidade |
| RN-04 | Status inicial do pedido = `PENDENTE` |
| RN-05 | O evento de mensageria é disparado apenas quando o status muda para `APROVADO` |
| RN-06 | Pedidos com campo `urgente: true` são roteados para a fila `pedidos.urgente`; demais vão para `pedidos.normal` |

---

## Jornadas Principais (Use Cases)

### UC-01: Criar e Aprovar Pedido (fluxo completo)
1. Usuário cadastra cliente → `POST /clientes`
2. Usuário cadastra produto → `POST /produtos`
3. Usuário cria pedido → `POST /pedidos`
4. Sistema persiste pedido com status `PENDENTE`
5. Usuário aprova pedido → `PATCH /pedidos/:id/status`
6. Sistema publica evento na fila (normal ou urgente conforme flag)
7. Consumers atualizam estoque, geram faturamento e registram notificação

### UC-02: Consulta Consolidada via GraphQL
1. Usuário executa query `pedidos` no GraphQL Playground
2. Sistema retorna pedidos com cliente, valor e itens

### UC-03: Exportação de Pedido
1. Usuário acessa `GET /pedidos/:id/export?format=json` ou `?format=xml`
2. Sistema retorna o pedido no formato solicitado
