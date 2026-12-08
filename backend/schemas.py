from pydantic import BaseModel, Field, ConfigDict
from typing import Literal
from datetime import datetime


class FilmeCreate(BaseModel):
    tmdb_id: int
    titulo: str = Field(min_length=1)
    poster: str | None = None
    genero: str | None = None
    ano: int | None = None
    status: Literal["assistir_mais_tarde", "assistido"] = "assistir_mais_tarde"
    nota: float | None = Field(default=None, ge=0.5, le=5)


class FilmeUpdate(BaseModel):
    status: Literal["assistir_mais_tarde", "assistido"] | None = None
    nota: float | None = Field(default=None, ge=0.5, le=5)


class FilmeResponse(FilmeCreate):
    id: int
    data_adicao: datetime

    model_config = ConfigDict(from_attributes=True)