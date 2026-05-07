# api_teste

Aplicação **web (frontend)** + **API (backend)** com **MySQL** para:

- Login
- Cadastro de produtos
- Grid de produtos
- Dashboard com controle de **entradas** e **saídas** (movimentações)

## Requisitos

- Node.js **20.19+** (se estiver em 20.18, o Vite pode reclamar de engine)
- MySQL rodando localmente

## Banco de dados (MySQL)

Crie o banco:

```sql
CREATE DATABASE api_teste;
```

Depois edite o arquivo `backend/.env` e ajuste:

- `DATABASE_URL`
- `JWT_SECRET`

Exemplo:

```bash
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/api_teste"
PORT=4000
JWT_SECRET="troque-este-segredo"
```

### Criar o banco com 1 comando

Se preferir, dá pra criar automaticamente usando o `DATABASE_URL`:

```bash
cd api_teste
npm run db:create
```

E depois aplicar as tabelas:

```bash
npm run db:migrate
```

## Backend (API)

Em um terminal:

```bash
cd api_teste/backend
npm install
npx prisma migrate dev
npm run dev
```

API em `http://localhost:4000/api`.

## Frontend (Web)

Em outro terminal:

```bash
cd api_teste/frontend
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite (normalmente `http://localhost:5173`).

## Rodar tudo com um comando (frontend + backend)

Na raiz do `api_teste/`:

```bash
cd api_teste
npm install
npm run dev
```

Isso sobe:

- backend: `http://localhost:4000/api`
- frontend: o endereço do Vite (normalmente `http://localhost:5173`)

## Rotas principais (API)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/products`
- `POST /api/products`
- `POST /api/movements`
- `GET /api/dashboard/summary`

## Swagger (documentação)

- Swagger UI: `http://localhost:4000/api/docs`
- OpenAPI JSON: `http://localhost:4000/api/openapi.json`

## Insomnia (Collection)

Arquivo: `api_teste/api_teste.insomnia.json`

Fluxo recomendado:

1. Importe o JSON no Insomnia
2. Rode `Auth → Register` (se ainda não tiver usuário)
3. Rode `Auth → Login (copie o token da resposta)`
4. Cole o JWT no ambiente (`token`) e rode as demais rotas (já usam `Bearer {{ _.token }}`)

## Como pegar o token para usar no Swagger

1. Faça login no Insomnia (`Auth → Login...`) e copie o campo `token` do JSON de resposta
2. No Swagger UI (`/api/docs`), clique em **Authorize**
3. Cole o token:
   - geralmente funciona colar **só o token**
   - se não aceitar, cole como `Bearer SEU_TOKEN`

