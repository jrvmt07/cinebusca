import { validateRating, type Movie, type MovieInput, type MovieStatus, type SavedMovie } from "@/features/movies/domain";
export const defaultApiUrl = (import.meta.env['VITE_API_URL'] || "http://127.0.0.1:8000").replace(/\/$/, "");
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); this.name = "ApiError"; }
}
const errors: Record<number, string> = {
  404: "O filme não foi encontrado. Atualize sua coleção e tente novamente.",
  409: "Este filme já está na sua coleção.",
  422: "Os dados enviados não foram aceitos. Confira o status e a avaliação.",
};
async function request<T>(base: string, path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${base.replace(/\/$/, "")}${path}`, {
      ...options, signal: options.signal ?? controller.signal,
      headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
    });
    if (!response.ok) {
      let message = errors[response.status] || "Não foi possível concluir a solicitação. Tente novamente.";
      try { const body = await response.json(); if (typeof body.detail === "string" && !errors[response.status]) message = body.detail; } catch { /* An error body is optional. */ }
      throw new ApiError(message, response.status);
    }
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted) throw error;
    throw new ApiError("Não foi possível conectar à API. Verifique o endereço, se o backend está rodando e a configuração de CORS.", 0);
  } finally { clearTimeout(timeout); }
}
export const api = {
  search: (base: string, title: string, signal?: AbortSignal) => request<Movie[]>(base, `/filmes?titulo=${encodeURIComponent(title)}`, signal ? { signal } : {}),
  list: (base: string, signal?: AbortSignal) => request<SavedMovie[]>(base, "/watchlist", signal ? { signal } : {}),
  get: (base: string, id: number) => request<SavedMovie>(base, `/watchlist/${id}`),
  create: (base: string, input: MovieInput) => { validateRating(input.status, input.nota); return request<SavedMovie>(base, "/watchlist", { method: "POST", body: JSON.stringify(input) }); },
  update: (base: string, id: number, input: { status: MovieStatus; nota: number | null }) => { validateRating(input.status, input.nota); return request<SavedMovie>(base, `/watchlist/${id}`, { method: "PATCH", body: JSON.stringify(input) }); },
  remove: (base: string, id: number) => request<void>(base, `/watchlist/${id}`, { method: "DELETE" }),
};
