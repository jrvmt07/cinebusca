from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime, timezone
from database import Base


class Watchlist(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    tmdb_id = Column(Integer, unique=True, nullable=False)
    titulo = Column(String, nullable=False)
    poster = Column(String, nullable=True)
    genero = Column(String, nullable=True)
    ano = Column(Integer, nullable=True)
    status = Column(String, default="assistir_mais_tarde", nullable=False)
    nota = Column(Float, nullable=True)
    data_adicao = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )