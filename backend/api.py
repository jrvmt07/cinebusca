import os
import requests

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database import engine, Base
from routes.watchlist import router as watchlist_router
import models

load_dotenv()

app = FastAPI(
    title="CineBusca API",
    description="API de pesquisa e gerenciamento de filmes",
    version="2.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(watchlist_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://cinebusca-xb4b-six.vercel.app"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)

TOKEN = os.getenv("TMDB_TOKEN")
BASE_URL = "https://api.themoviedb.org/3"
IMAGE_URL = "https://image.tmdb.org/t/p/w500"

HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "accept": "application/json"
}


@app.get("/")
def inicio():
    return {"mensagem": "CineBusca API funcionando!"}


def buscar_generos():
    resposta = requests.get(
        f"{BASE_URL}/genre/movie/list",
        headers=HEADERS,
        params={"language": "pt-BR"},
        timeout=15
    )

    resposta.raise_for_status()

    return {
        genero["id"]: genero["name"]
        for genero in resposta.json()["genres"]
    }


def buscar_provedores(id_filme):
    resposta = requests.get(
        f"{BASE_URL}/movie/{id_filme}/watch/providers",
        headers=HEADERS,
        timeout=15
    )

    resposta.raise_for_status()

    brasil = resposta.json()["results"].get("BR", {})
    provedores = brasil.get("flatrate", [])

    return [
        provedor["provider_name"]
        for provedor in provedores
    ]


@app.get("/filmes")
def buscar_filmes(titulo: str):
    if not TOKEN:
        raise HTTPException(
            status_code=500,
            detail="Token da TMDB não configurado."
        )

    try:
        resposta = requests.get(
            f"{BASE_URL}/search/movie",
            headers=HEADERS,
            params={
                "query": titulo,
                "language": "pt-BR"
            },
            timeout=15
        )

        resposta.raise_for_status()

        dados = resposta.json()
        mapa_generos = buscar_generos()

        filmes = []

        for resultado in dados["results"]:
            data = resultado.get("release_date")
            poster = resultado.get("poster_path")

            ids_generos = resultado["genre_ids"]

            generos = [
                mapa_generos[id_genero]
                for id_genero in ids_generos
                if id_genero in mapa_generos
            ]

            filme = {
                "tmdb_id": resultado["id"],
                "titulo": resultado["title"],
                "ano": int(data[:4]) if data else None,
                "genero": ", ".join(generos) if generos else "Não informado",
                "nota": resultado["vote_average"],
                "sinopse": resultado["overview"] or "Sinopse não disponível",
                "poster": f"{IMAGE_URL}{poster}" if poster else None,
                "plataformas": buscar_provedores(resultado["id"])
            }

            filmes.append(filme)

        return filmes

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Erro na comunicação com a TMDB."
        )