# API REST PIX Node Express TypeScript

API REST desenvolvida em Node.js, Express e TypeScript para testes de integração de API em aulas sobre testes.

## Características

- ✅ Autenticação JWT com super usuário
- ✅ Endpoints PIX QRCode (criar, simular pagamento, verificar status)
- ✅ Banco de dados SQLite (arquivo local, sem necessidade de Docker)
- ✅ Documentação Swagger/OpenAPI completa
- ✅ Execução simples com `npm run dev`

## Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn

## Instalação

```bash
npm install
```

## Execução

```bash
npm run dev
```

A API estará disponível em `http://localhost:3000` e o banco de dados SQLite será criado automaticamente em `db.sqlite`.

## Documentação Swagger

A documentação Swagger está definida em um arquivo JSON simples (`src/swagger/swagger.json`) seguindo a especificação OpenAPI 3.0.

A documentação interativa da API está disponível em:

**http://localhost:3000/api-docs**

No Swagger UI você pode:
- Visualizar todos os endpoints disponíveis
- Ver exemplos de requisições e respostas
- Testar os endpoints diretamente na interface
- Ver os schemas de dados utilizados
- Autenticar usando o botão "Authorize" com o Bearer token obtido no login

## Endpoints

### Autenticação

#### POST /auth/login
Login com super usuário padrão.

**Body:**
```json
{
  "email": "admin@admin.com",
  "password": "admin"
}
```

**Resposta:**
```json
{
  "data": {
    "token": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "error": null
}
```

### PIX QRCode

Todos os endpoints PIX requerem autenticação via Bearer token no header:
```
Authorization: Bearer <token>
```

#### POST /pixQrCode/create
Cria um QRCode PIX.

**Body:**
```json
{
  "amount": 4000,
  "expiresIn": 3600,
  "description": "Pagamento PIX com AbacatePay",
  "customer": {
    "name": "João Silva",
    "cellphone": "11999999999",
    "email": "joao@example.com",
    "taxId": "12345678900"
  },
  "metadata": {
    "pedidoId": "123"
  }
}
```

**Resposta:**
```json
{
  "data": {
    "id": "pix_charabc123456789",
    "amount": 4000,
    "status": "PENDING",
    "devMode": true,
    "method": "PIX",
    "brCode": "...",
    "brCodeBase64": "...",
    "platformFee": 80,
    "description": "Pagamento PIX com AbacatePay",
    "metadata": {
      "pedidoId": "123"
    },
    "createdAt": "2024-12-06T18:56:15.538Z",
    "updatedAt": "2024-12-06T18:56:15.538Z",
    "expiresAt": "2024-12-06T18:56:15.538Z"
  },
  "error": null
}
```

#### POST /pixQrCode/simulate-payment
Simula o pagamento de um QRCode PIX.

**Query Parameters:**
- `id`: ID do QRCode PIX

**Body:**
```json
{
  "metadata": {}
}
```

**Resposta:**
```json
{
  "data": {
    "id": "pix_charabc123456789",
    "status": "PAID",
    ...
  },
  "error": null
}
```

#### GET /pixQrCode/check
Verifica o status de um QRCode PIX.

**Query Parameters:**
- `id`: ID do QRCode PIX

**Resposta:**
```json
{
  "data": {
    "id": "pix_charabc123456789",
    "status": "PENDING",
    ...
  },
  "error": null
}
```

## Estrutura do Projeto

```
src/
├── config/
│   ├── database.ts          # Configuração SQLite
│   └── swagger.ts           # Configuração Swagger/OpenAPI
├── controllers/
│   ├── auth.controller.ts   # Controller de autenticação
│   └── pix.controller.ts    # Controller de PIX
├── middleware/
│   └── auth.middleware.ts   # Middleware de autenticação
├── models/
│   └── pix.model.ts         # Interfaces TypeScript
├── routes/
│   ├── auth.routes.ts       # Rotas de autenticação
│   └── pix.routes.ts        # Rotas de PIX
├── services/
│   ├── auth.service.ts      # Lógica de autenticação
│   └── pix.service.ts       # Lógica de negócio PIX
├── utils/
│   ├── jwt.util.ts          # Utilitários JWT
│   └── pix.util.ts          # Utilitários PIX
└── app.ts                   # Configuração Express
```

## Banco de Dados

O banco de dados SQLite é criado automaticamente na primeira execução. O arquivo `db.sqlite` será gerado na raiz do projeto.

### Tabelas

#### Tabela: `users`

Usuários do sistema. O usuário admin padrão é criado automaticamente (admin@admin.com / admin).

| Coluna | Tipo | Restrições | Descrição |
|--------|------|------------|-----------|
| `id` | TEXT | PRIMARY KEY | Identificador único do usuário |
| `email` | TEXT | UNIQUE NOT NULL | Email do usuário (único) |
| `password` | TEXT | NOT NULL | Senha criptografada (bcrypt) |
| `role` | TEXT | NOT NULL DEFAULT 'user' | Papel do usuário (admin, user) |
| `createdAt` | TEXT | NOT NULL | Data de criação (ISO 8601) |

#### Tabela: `pix_qrcodes`

QRCode PIX criados no sistema.

| Coluna | Tipo | Restrições | Descrição |
|--------|------|------------|-----------|
| `id` | TEXT | PRIMARY KEY | Identificador único do QRCode |
| `amount` | INTEGER | NOT NULL | Valor do pagamento em centavos |
| `status` | TEXT | NOT NULL DEFAULT 'PENDING' | Status do pagamento (PENDING, PAID, EXPIRED) |
| `devMode` | INTEGER | NOT NULL DEFAULT 1 | Modo de desenvolvimento (1 = true, 0 = false) |
| `method` | TEXT | NOT NULL DEFAULT 'PIX' | Método de pagamento |
| `brCode` | TEXT | NOT NULL | Código BR do PIX (string) |
| `brCodeBase64` | TEXT | NOT NULL | Código BR do PIX em Base64 |
| `platformFee` | INTEGER | NOT NULL | Taxa da plataforma em centavos (2% do valor) |
| `description` | TEXT | NULL | Descrição do pagamento |
| `metadata` | TEXT | NULL | Metadados adicionais (JSON string) |
| `createdAt` | TEXT | NOT NULL | Data de criação (ISO 8601) |
| `updatedAt` | TEXT | NOT NULL | Data da última atualização (ISO 8601) |
| `expiresAt` | TEXT | NOT NULL | Data de expiração do QRCode (ISO 8601) |

## Desenvolvimento

```bash
# Desenvolvimento com hot reload
npm run dev

# Build para produção
npm run build

# Executar produção
npm start
```

## Notas

- O banco SQLite pode ser acessado diretamente por outras aplicações através do arquivo `db.sqlite`
- Os códigos PIX gerados são simulados no padrão brasileiro
- A taxa da plataforma é calculada como 2% do valor
- Tokens JWT expiram em 24 horas

