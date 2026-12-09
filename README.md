# 🎬 CineBusca

Aplicação FullStack para pesquisa, organização e avaliação de filmes, integrada à API do The Movie Database (TMDB).

## 🌐 Acesse o projeto

- [Acessar CineBusca](https://cinebusca-xb4b-six.vercel.app/)
- [Documentação da API](https://cinebusca-api.onrender.com/docs)

## Objetivo

O CineBusca busca facilitar a descoberta de filmes e suas plataformas de streaming, permitindo que o usuário organize sua coleção pessoal e registre suas avaliações.

## Funcionalidades

- Pesquisa de filmes em tempo real.
- Consulta de plataformas de streaming disponíveis no Brasil.
- Lista de filmes para assistir mais tarde.
- Gerenciamento de filmes assistidos.
- Avaliações pessoais de 0,5 a 5 estrelas.
- Edição e exclusão de registros.
- Persistência de dados em SQLite.

## Tecnologias utilizadas

### Backend

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- Requests
- Uvicorn
- Python-dotenv

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

### Ferramentas

- Git e GitHub
- Swagger
- TMDB API

## Recurso principal

O principal recurso da aplicação é a Watchlist, responsável pelo gerenciamento da coleção de filmes do usuário.

## Endpoints da API

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /filmes?titulo=nome | Pesquisar filmes |
| GET | /watchlist | Listar coleção |
| GET | /watchlist/{id} | Buscar registro |
| POST | /watchlist | Adicionar filme |
| PATCH | /watchlist/{id} | Atualizar registro |
| DELETE | /watchlist/{id} | Remover filme |

## Como executar

### 1. Clonar o repositório

```bash
git clone https://github.com/jrvmt07/cinebusca.git
cd cinebusca
```

### 2. Configurar o backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Crie um arquivo `.env` dentro da pasta backend:

```env
TMDB_TOKEN=seu_token
```

Inicie o servidor
