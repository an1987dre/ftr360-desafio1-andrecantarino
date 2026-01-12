## Brev.ly Server (Fastify + Drizzle + Postgres)

Checklist (Backend):

- [ ]  Deve ser possível criar um link
  - [ ]  Não deve ser possível criar um link com URL encurtada mal formatada
  - [ ]  Não deve ser possível criar um link com URL encurtada já existente
- [ ]  Deve ser possível deletar um link
- [ ]  Deve ser possível obter a URL original por meio de uma URL encurtada
- [ ]  Deve ser possível listar todas as URL’s cadastradas
- [ ]  Deve ser possível incrementar a quantidade de acessos de um link
- [ ]  Deve ser possível exportar os links criados em um CSV
  - [ ]  Deve ser possível acessar o CSV por meio de uma CDN (Amazon S3, Cloudflare R2, etc)
  - [ ]  Deve ser gerado um nome aleatório e único para o arquivo
  - [ ]  Deve ser possível realizar a listagem de forma performática
  - [ ]  O CSV deve ter campos como, URL original, URL encurtada, contagem de acessos e data de criação.

### Requisitos

- Node.js 18+
- Postgres

### Variáveis de ambiente

Crie um arquivo `.env` baseado no conteúdo de `env.example`.

### Scripts

- `npm run dev`: inicia a API em modo desenvolvimento
- `npm run build`: compila TypeScript
- `npm start`: inicia a partir do código compilado
- `npm run db:migrate`: aplica a migração mínima para criar a tabela `links`

### Endpoints principais

- `POST /links` { originalUrl, shortCode }
- `DELETE /links/:shortCode`
- `GET /links` (page, limit, order)
- `GET /links/:shortCode`
- `GET /links/:shortCode/original` (incrementa acesso e retorna `{ originalUrl }`)
- `POST /links/:shortCode/access`
- `GET /export/csv` (gera CSV, faz upload no S3 e retorna `{ url, key }`)

