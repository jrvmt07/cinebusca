import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, defaultApiUrl } from "@/services/api";
import { createMovieInput, type Movie, type MovieStatus, type SavedMovie } from "./domain";
const ApiContext = createContext({ url: defaultApiUrl, setUrl: (_url: string) => {} });
export function MovieProvider({ children }: { children: ReactNode }) {
  const [url, setUrl] = useState(defaultApiUrl);
  return <ApiContext.Provider value={{ url, setUrl }}>{children}</ApiContext.Provider>;
}
export function useApiConnection() { return useContext(ApiContext); }
export function useMovies() {
  const { url } = useApiConnection();
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return useQuery({ queryKey: ["watchlist", url], queryFn: ({ signal }) => api.list(url, signal), enabled: ready, retry: false, staleTime: 30000 });
}
export function useMovieActions() {
  const { url } = useApiConnection();
  const client = useQueryClient();
  const { data: movies = [] } = useMovies();
  const mutation = useMutation({
    mutationFn: async (action: { type: "add"; movie: Movie; status: MovieStatus } | { type: "update"; movie: SavedMovie; status: MovieStatus; rating: number | null } | { type: "remove"; movie: SavedMovie }) => {
      if (action.type === "add") return api.create(url, createMovieInput(action.movie, action.status, movies));
      if (action.type === "update") return api.update(url, action.movie.id, { status: action.status, nota: action.rating });
      return api.remove(url, action.movie.id);
    },
    onSuccess: async (_data, action) => {
      await client.invalidateQueries({ queryKey: ["watchlist", url] });
      toast.success(action.type === "remove" ? "Filme removido da coleção." : action.type === "add" ? "Filme adicionado à coleção." : "Filme atualizado.");
    },
    onError: async (error) => { toast.error(error.message); await client.invalidateQueries({ queryKey: ["watchlist", url] }); },
  });
  return mutation;
}
