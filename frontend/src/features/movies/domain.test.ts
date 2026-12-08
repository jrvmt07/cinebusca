import { describe, expect, it } from "vitest";
import { createMovieInput, movieStats, validateRating, type Movie, type SavedMovie } from "./domain";
const movie: Movie = { tmdb_id: 157336, titulo: "Interestelar", ano: 2014, genero: "Ficção científica", nota: 8.5, poster: null };
const saved: SavedMovie = { ...movie, id: 42, status: "assistido", nota: 4.5, data_adicao: "2026-12-08T12:00:00Z" };
describe("Regras dos filmes", () => {
  it("aceita avaliações pessoais de 0,5 a 5 em passos de 0,5", () => { for (let n = .5; n <= 5; n += .5) expect(() => validateRating("assistido", n)).not.toThrow(); for (const n of [0, .25, 4.7, 5.5, 8.5, NaN]) expect(() => validateRating("assistido", n)).toThrow(); });
  it("somente filmes assistidos podem receber avaliação", () => { expect(() => validateRating("assistir_mais_tarde", 4.5)).toThrow(); expect(() => validateRating("assistir_mais_tarde", null)).not.toThrow(); });
  it("não envia a nota da TMDB como avaliação pessoal", () => { expect(createMovieInput(movie, "assistido", []).nota).toBeNull(); });
  it("não permite duplicação por tmdb_id", () => { expect(() => createMovieInput(movie, "assistir_mais_tarde", [saved])).toThrow(); expect(createMovieInput({ ...movie, tmdb_id: 1 }, "assistir_mais_tarde", [saved]).tmdb_id).toBe(1); });
  it("calcula estatísticas com notas pessoais de assistidos apenas", () => {
    const stats = movieStats([saved, { ...saved, id: 43, tmdb_id: 2, nota: 3.5 }, { ...saved, id: 44, tmdb_id: 3, nota: null }, { ...saved, id: 45, tmdb_id: 4, status: "assistir_mais_tarde", nota: null }]);
    expect(stats.watched).toBe(3); expect(stats.watchlist).toBe(1); expect(stats.average).toBe(4); expect(stats.rated).toBe(2); expect(stats.top[0]?.id).toBe(42);
  });
  it("não inventa estatísticas sem registros", () => { expect(movieStats([]).average).toBeNull(); expect(movieStats([]).watched).toBe(0); });
});
