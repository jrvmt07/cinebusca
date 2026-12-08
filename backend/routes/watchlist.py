from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from schemas import FilmeCreate, FilmeUpdate, FilmeResponse
import crud

router = APIRouter(
    prefix="/watchlist",
    tags=["Watchlist"]
)


@router.post("", response_model=FilmeResponse, status_code=201)
def criar(dados: FilmeCreate, db: Session = Depends(get_db)):
    return crud.criar_filme(db, dados)


@router.get("", response_model=list[FilmeResponse])
def listar(db: Session = Depends(get_db)):
    return crud.listar_filmes(db)


@router.get("/{filme_id}", response_model=FilmeResponse)
def buscar(filme_id: int, db: Session = Depends(get_db)):
    return crud.buscar_filme(db, filme_id)


@router.patch("/{filme_id}", response_model=FilmeResponse)
def atualizar(
    filme_id: int,
    dados: FilmeUpdate,
    db: Session = Depends(get_db)
):
    return crud.atualizar_filme(db, filme_id, dados)


@router.delete("/{filme_id}", status_code=204)
def remover(filme_id: int, db: Session = Depends(get_db)):
    crud.remover_filme(db, filme_id)