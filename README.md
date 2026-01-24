# ftr360-desafio1-andrecantarino
Faculdade de Tecnologia Rocketseat | Pós Tech Developer 360 | Desafio 01

# Desafio Fase 1 - Brev.ly

## Descrição do desafio

Vamos desenvolver uma aplicação FullStack de encurtador de URL: o **Brev.ly**! 

O objetivo é criar uma aplicação que permita o cadastro, listagem e remoção de links encurtados, geração de relatório dos acessos de cada link e também o redirecionamento correto do link encurtado para o link original.

<aside>
💜 Acesse o [**link**](https://www.figma.com/community/file/1477335071553579816/encurtador-de-links) do Figma aqui.

</aside>

Como esse é um projeto FullStack, você irá exercitar três áreas diferentes: Frontend, Backend e DevOps. Para facilitar a leitura, a documentação com a descrição mais detalhada de cada área estão separadas nas subpáginas abaixo:

### Back-end

[Descrição e Requisitos](./docs/desafio-backend.md)

### Front-end

[Descrição e Requisitos](./docs/desafio-frontend.md)

---

## Entrega

Esse desafio deve ser entregue na nossa plataforma.
Para o envio, é necessário criar um repositório no GitHub e enviar o link  do seu repositório na nossa plataforma com a sua resolução!

Porém, é **importante seguir alguns padrões** para que possamos **corrigir** corretamente o seu projeto:

- O repositório deve estar público;
- O repositório deve conter a resolução dos três desafios;
- O repositório deve ter duas subpastas
    - `web` vai conter a resolução completa do desafio Front-end;
    - `server` vai conter a resolução completa dos desafios Back-end e DevOps.
- O repositório deve conter o código referente as regras e funcionalidades obrigatórias. Caso queira se desafiar com funcionalidades extras (ex.: React SSR em vez de SPA), crie o código com essas alterações em uma nova `branch`, preservando o seu código original do desafio.

Após concluir o desafio, se você se sentir confortável, o que acha de postar no LinkedIn 
contando como foi a sua experiência compartilhando o seu projeto e o seu aprendizado?
É uma excelente forma de demonstrar seus conhecimentos e atrair novas oportunidades! 👀

E pode marcar a gente, viu? Vai ser incrível acompanhar toda a sua evolução! 💜

---

## Dicas

Esse projeto tem como forte inspiração as funcionalidades e tecnologias vistas no projeto `Upload Widget`. Então caso tenha dúvidas, vale a pena revisitar as aulas ([**frontend**](https://ftr.rocketseat.com.br/classroom/aplicacao-de-upload-de-imagens) e [**backend**](https://ftr.rocketseat.com.br/classroom/aplicacao-de-upload-de-imagens-1)) ou o código do projeto ([**frontend**](https://github.com/rocketseat-education/ftr-pos-360-upload-widget-web) e [**backend**](https://github.com/rocketseat-education/ftr-pos-360-upload-widget-server)) pois podem te ajudar bastante na resolução desse desafio.

E caso você queira apenas ver um exemplo de resultado final dessa aplicação, disponibilizamos o vídeo abaixo com todas as funcionalidades

https://www.youtube.com/watch?v=asZn42mUOmw

---

## Considerações finais

Lembre-se que o intuito de um desafio é te impulsionar, por isso, dependendo do desafio, pode ser que você precise ir além do que foi discutido em sala de aula. 
Mas isso não é algo ruim: ter autonomia para buscar informações extras é uma habilidade muito valiosa e vai ser ótimo pra você treinar ela aqui com a gente!

E lembre-se: **tenha calma**! Enfrentar desafios faz parte do seu processo de aprendizado! 

Se precisar de alguma orientação ou suporte, estamos aqui com você!
Bons estudos e boa prática! 💜

---

## Brev.ly — Encurtador de URLs (Projeto)

### Descrição
Aplicação Fullstack que permite criar, listar, acessar e remover links encurtados. Inclui redirecionamento automático via rota dinâmica e exportação de relatório em CSV.

- Figma (referência visual): https://www.figma.com/community/file/1477335071553579816/encurtador-de-links
- Pastas:
  - `server/` — API (Fastify + Drizzle + Postgres) e infraestrutura (Docker)
  - `web/` — SPA (Vite + React + TypeScript)

### Regras de negócio
- Criar link com `originalUrl` e `shortCode` válido/único.
- Deletar link por `shortCode`.
- Obter link por `shortCode`.
- Redirecionar e incrementar acessos via `GET /links/:shortCode/original`.
- Listar links com paginação.
- Exportar CSV com colunas: original_url, short_code, access_count, created_at.
- Exportação local: salva CSV em `server/src/uploads` e baixa no navegador.
- Exportação S3 (opcional): preparada e ativada via `?useS3=1`.

### Tecnologias (Frontend)
- React 18 + TypeScript
- Vite
- React Router
- @tanstack/react-query
- react-hook-form + zod

### Tecnologias (Backend)
- Node.js + TypeScript
- Fastify
- Drizzle ORM (Postgres)
- Postgres
- Docker/Docker Compose
- (Opcional) AWS S3 para exportação de CSV

### Documentação da API
Base URL (dev): `http://localhost:3333`

- `GET /ping` → "pong"
- `POST /links` — body `{ originalUrl, shortCode }`
- `GET /links?page=1&limit=20&order=desc`
- `GET /links/:shortCode`
- `GET /links/:shortCode/original` — incrementa acesso e retorna `{ originalUrl }`
- `POST /links/:shortCode/access` — incrementa acesso
- `DELETE /links/:shortCode`
- `GET /export/csv` — gera, salva em `server/src/uploads` e baixa o CSV
- `GET /export/csv?useS3=1` — envia para S3 e retorna `{ url, key }`

Exemplos:
```bash
curl http://localhost:3333/ping
curl -X POST http://localhost:3333/links -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://globo.com","shortCode":"Ka7hpC3ccu"}'
curl "http://localhost:3333/links?page=1&limit=20"
curl http://localhost:3333/links/Ka7hpC3ccu/original
curl -X DELETE http://localhost:3333/links/Ka7hpC3ccu
curl -OJ "http://localhost:3333/export/csv"
```

### Como executar

Pré-requisitos: Docker e Docker Compose.

Requisitos de versões (ambiente local):
- Node.js 20.x LTS (recomendado)
- npm 10+ (ou pnpm/yarn equivalentes)
- Docker 24+ e Docker Compose

1) Subir Postgres e API
```bash
npm run db:up
npm run server:build
npm run server:migrate
npm run server:up
curl http://localhost:3333/ping
```

2) Frontend
```bash
cd web
cp env.example .env  # VITE_BACKEND_URL=http://localhost:3333
npm install
npm run dev
# http://localhost:5173
```

3) Exportar CSV (local)
```bash
curl -OJ "http://localhost:3333/export/csv"
# arquivo salvo também em server/src/uploads/
```

Observação (modo local sem Docker):
```bash
cd server
cp env.example .env
npm install
npm run db:migrate
npm run dev
```

### Variáveis de ambiente
Backend (`server/.env`):
```
PORT=3333
DATABASE_URL=postgres://postgres:postgres@localhost:5432/brevly
# S3 opcional
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_S3_PUBLIC_URL=
```
Frontend (`web/.env`):
```
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:3333
```

### Templates / Páginas
- Home (`/`)
  - Formulário (originalUrl, shortCode com sugestão automática), lista com copiar/remover (modal de confirmação), paginação, botão “Baixar CSV” e snackbar (5s).
  - Desktop:
    ![Home Desktop](./docs/ftr360-desafio1-andrecantarino-home-desktop.png)
  - Mobile:
    ![Home Mobile](./docs/ftr360-desafio1-andrecantarino-home-mobile.png)

- Redirect (`/:shortCode`)
  - Card “Redirecionando…” centralizado com link de fallback “Acesse aqui”.
  - Desktop:
    ![Redirect Desktop](./docs/ftr360-desafio1-andrecantarino-redirect-desktop.png)
  - Mobile:
    ![Redirect Mobile](./docs/ftr360-desafio1-andrecantarino-redirect-mobile.png)

- Not Found (`*`)
  - Card “404 — Link não encontrado” com link para a Home.
  - Desktop:
    ![Not Found Desktop](./docs/ftr360-desafio1-andrecantarino-notfound-desktop.png)
  - Mobile:
    ![Not Found Mobile](./docs/ftr360-desafio1-andrecantarino-notfound-mobile.png)
