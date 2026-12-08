from sqlalchemy.orm import Session
from models import Watchlist
from schemas import FilmeCreate, FilmeUpdate
from fastapi import HTTPException

def criar_filme(db: Session, dados: FilmeCreate):
    existente = db.query(Watchlist).filter(
        Watchlist.tmdb_id == dados.tmdb_id
    ).first()

    if existente:
        raise HTTPException(409, "Filme já cadastrado")

    if dados.nota is not None and dados.status != "assistido":
        raise HTTPException(422, "Avalie apenas filmes assistidos")

    filme = Watchlist(**dados.model_dump())

    db.add(filme)
    db.commit()
    db.refresh(filme)

    return filme


def listar_filmes(db: Session):
    return db.query(Watchlist).all()


def buscar_filme(db: Session, filme_id: int):
    filme = db.query(Watchlist).filter(
        Watchlist.id == filme_id
    ).first()

    if filme is None:
        raise HTTPException(404, "Filme não encontrado")

    return filme

def atualizar_filme(db: Session, filme_id: int, dados: FilmeUpdate):
    filme = buscar_filme(db, filme_id)

    alteracoes = dados.model_dump(exclude_unset=True)

    status = alteracoes.get("status", filme.status)
    nota = alteracoes.get("nota", filme.nota)

    if status is None:
        raise HTTPException(422, "Status inválido")

    if status == "assistir_mais_tarde":
        if alteracoes.get("nota") is not None:
            raise HTTPException(422, "Avalie apenas filmes assistidos")

        nota = None

    filme.status = status
    filme.nota = nota

    db.commit()
    db.refresh(filme)

    return filme

def remover_filme(db: Session, filme_id: int):
    filme = buscar_filme(db, filme_id)

    db.delete(filme)
    db.commit()