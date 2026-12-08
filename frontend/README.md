# CineBusca 2.0

Frontend de descoberta e gerenciamento pessoal de filmes, integrado diretamente à API FastAPI existente. Tema cinematográfico escuro, destaque vermelho e interface em português. Nenhum mock, banco alternativo, autenticação ou armazenamento de filmes no navegador foi adicionado.

## Estrutura e adaptação ao ambiente

Este repositório é o frontend. O ambiente Lovable exige manter React, TypeScript, Vite, TanStack Start e Tailwind v4 na raiz, em vez de criar outro aplicativo em `frontend/` com `App.jsx`. O backend Python não foi fornecido e não foi modificado. Para integrar ao monorepo original, esta pasta inteira pode ocupar `cinebusca/frontend/`, sem `.git` e `node_modules`.

- `src/routes/`: Explorar (`/`), Assistir mais tarde, Assistidos e Dashboard, com metadados individuais.
- `src/features/movies/app-shell.tsx`: navegação, conexão e estrutura visual.
- `src/features/movies/pages.tsx`: telas e filtros.
- `src/features/movies/movie-card.tsx`: pôsteres, detalhes, avaliação e confirmação de exclusão.
- `src/features/movies/use-movies.tsx`: consultas, mutações e atualização da coleção.
- `src/features/movies/domain.ts`: contratos, regras de avaliação e estatísticas.
- `src/services/api.ts`: todas as requisições HTTP.
- `src/styles.css`: tokens e estilos compartilhados.
- `src/routes/__root.tsx`: fontes, idioma e notificações.
- `src/features/movies/domain.test.ts` e `src/services/api.test.ts`: testes de regras e contrato HTTP.
- `.env.example`: endereço público do backend (não é uma chave secreta).

## Executar o frontend

Requisitos: Node.js compatível com Vite 8 (22.12+ na série 22) e npm.

No PowerShell, dentro da pasta frontend:

```powershell
npm.cmd install
npm.cmd run dev
```

Abra http://127.0.0.1:5173. A configuração local usa VITE_API_URL=http://127.0.0.1:8000 em .env.local. Nunca inclua o token TMDB no frontend.

```powershell
npm.cmd run test
npm.cmd run build
```

## Executar o backend existente

Em outro terminal PowerShell, dentro de cinebusca/backend:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
python -m uvicorn api:app --reload
```

O backend deve permitir http://127.0.0.1:5173 e http://localhost:5173 no CORS. A documentação da API está em http://127.0.0.1:8000/docs.

## Fluxos e regras

- A coleção é lida via `GET /watchlist`. A pesquisa usa `GET /filmes?titulo=...`, sem catálogo inventado ou endpoint de tendências inexistente.
- Criar envia `nota: null`, nunca a nota TMDB. Adição fica desabilitada se não for possível verificar a coleção para evitar duplicações.
- PATCH/DELETE usam `id` do registro, não `tmdb_id`. Conflito HTTP 409 é exibido ao usuário.
- Avaliações pessoais: 0,5 a 5 em passos de 0,5, somente em filmes assistidos. É possível editar ou limpar a avaliação.
- Mover para assistir mais tarde limpa a avaliação. Exclusão exige confirmação e respeita HTTP 204 sem corpo.
- Ordenação por título, data e avaliação (no histórico). Dashboard considera somente dados retornados pela API, com média de filmes assistidos avaliados.
- Loading, vazio, erro de conexão, pôster indisponível, erro HTTP 404/409/422 e notificações são tratados.

## Verificação e limite conhecido

Testes isolados usam respostas HTTP simuladas apenas dentro dos arquivos de teste para verificar regras e contratos; a aplicação nunca os utiliza. A API `127.0.0.1:8000` não está acessível no ambiente Lovable. Portanto, o fluxo completo com dados reais (pesquisar, criar, listar, editar e excluir) depende de um endereço da API acessível e ainda não foi validado. Para validar, pesquise um filme, adicione à lista, abra a lista, marque como assistido, atribua 4,5 estrelas, confirme o Dashboard, remova com confirmação e verifique que a coleção e as estatísticas foram atualizadas.

## Uso da IA

A IA foi utilizada para analisar o documento de requisitos, implementar as telas e a integração HTTP, estruturar testes e documentação e gerar uma foto ilustrativa de uma sala de cinema. Pôsteres e dados de filmes vêm exclusivamente da API existente. O desenvolvedor deve revisar o contrato com o Swagger, validar o CORS e testar a integração com o backend real antes da entrega acadêmica.
