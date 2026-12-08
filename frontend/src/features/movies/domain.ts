export type MovieStatus = "assistir_mais_tarde" | "assistido";
export interface Movie {
  tmdb_id: number;
  titulo: string;
  ano: number | null;
  genero: string | null;
  nota: number | null;
  sinopse?: string;
  poster: string | null;
  plataformas?: string[];
}
export interface SavedMovie extends Omit<Movie, "nota"> {
  id: number;
  status: MovieStatus;
  nota: number | null;
  data_adicao: string;
}
export type MovieInput = Pick<SavedMovie, "tmdb_id" | "titulo" | "poster" | "genero" | "ano" | "status" | "nota">;
export function validateRating(status: MovieStatus, rating: number | null) {
  if (rating === null) return;
  if (status !== "assistido") throw new Error("Somente filmes assistidos podem receber uma avaliação.");
  if (!Number.isFinite(rating) || rating < 0.5 || rating > 5 || !Number.isInteger(rating * 2)) {
    throw new Error("A avaliação deve ser de 0,5 a 5 estrelas, em intervalos de 0,5.");
  }
}
export function createMovieInput(movie: Movie, status: MovieStatus, saved: SavedMovie[]): MovieInput {
  if (saved.some((item) => item.tmdb_id === movie.tmdb_id)) throw new Error("Este filme já está na sua coleção.");
  return { tmdb_id: movie.tmdb_id, titulo: movie.titulo, poster: movie.poster, genero: movie.genero, ano: movie.ano, status, nota: null };
}
export function movieStats(movies: SavedMovie[]) {
  const watched = movies.filter((m) => m.status === "assistido");
  const rated = watched.filter((m) => m.nota !== null);
  return {
    watched: watched.length,
    watchlist: movies.filter((m) => m.status === "assistir_mais_tarde").length,
    rated: rated.length,
    average: rated.length ? rated.reduce((sum, m) => sum + (m.nota ?? 0), 0) / rated.length : null,
    top: [...rated].sort((a, b) => (b.nota ?? 0) - (a.nota ?? 0)).slice(0, 5),
  };
}
export function sortMovies(movies: SavedMovie[], sort: string) {
  return [...movies].sort((a, b) => {
    if (sort === "titulo") return a.titulo.localeCompare(b.titulo, "pt-BR");
    if (sort === "nota") return (b.nota ?? 0) - (a.nota ?? 0);
    return (Date.parse(b.data_adicao) || 0) - (Date.parse(a.data_adicao) || 0);
  });
}
