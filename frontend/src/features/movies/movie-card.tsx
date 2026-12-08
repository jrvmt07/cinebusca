import { useEffect, useState } from "react";
import { Bookmark, Check, CircleCheck, Film, Plus, Star, Trash2, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMovieActions, useMovies } from "./use-movies";
import { type Movie, type SavedMovie } from "./domain";
function Poster({ url, title, className }: { url: string | null; title: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return url && !failed ? <img src={url} alt={`Pôster de ${title}`} loading="lazy" onError={() => setFailed(true)} className={className} /> : <div className={`${className ?? "h-full"} flex flex-col items-center justify-center gap-2 text-muted-foreground`}><Film size={30} /><span className="text-[10px]">Pôster indisponível</span></div>;
}
export function MovieCard({ movie, personal = false }: { movie: Movie | SavedMovie; personal?: boolean }) {
  const [open, setOpen] = useState(false);
  const { data: movies = [], isSuccess } = useMovies();
  const saved = movies.find((m) => m.tmdb_id === movie.tmdb_id);
  const actions = useMovieActions();
  return <article className="movie-card">
    <div className="poster-frame"><Poster url={movie.poster} title={movie.titulo} /><Button variant="poster" onClick={() => setOpen(true)} aria-label={`Ver detalhes de ${movie.titulo}`} />
      {movie.nota !== null && <span className="poster-badge"><Star size={11} className="text-rating fill-rating" />{movie.nota.toFixed(1).replace(".", ",")}<span className="text-muted-foreground">/{personal ? "5" : "10"}</span></span>}
      <Button variant="posterTool" size="icon" className="poster-action" title={saved ? "Ver filme na coleção" : "Adicionar à lista"} aria-label={saved ? `Ver ${movie.titulo} na coleção` : `Adicionar ${movie.titulo} à lista`} disabled={actions.isPending || (!saved && !isSuccess)} onClick={() => saved ? setOpen(true) : actions.mutate({ type: "add", movie, status: "assistir_mais_tarde" })}>{saved ? <Check /> : <Plus />}</Button>
    </div><h3 title={movie.titulo}>{movie.titulo}</h3><div className="movie-meta"><span>{movie.ano ?? "Ano não informado"}</span><span className="truncate max-w-[65%]">{personal ? saved?.status === "assistido" ? "Assistido" : "Na sua lista" : movie.genero}</span></div>
    {open && <MovieDetails movie={movie} personal={personal} onClose={() => setOpen(false)} />}
  </article>;
}
function MovieDetails({ movie, personal, onClose }: { movie: Movie | SavedMovie; personal: boolean; onClose: () => void }) {
  const { data: movies = [], isSuccess } = useMovies();
  const saved = movies.find((m) => m.tmdb_id === movie.tmdb_id);
  const actions = useMovieActions();
  const [rating, setRating] = useState<number | null>(saved?.nota ?? null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setRating(saved?.nota ?? null); }, [saved?.nota]);
  const busy = actions.isPending;
  return <Dialog open onOpenChange={(value) => { if (!value) onClose(); }}><DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto w-[calc(100%-32px)] rounded-lg"><DialogHeader><DialogTitle className="pr-5 text-2xl leading-snug">{movie.titulo}</DialogTitle><DialogDescription>{[movie.ano, movie.genero].filter(Boolean).join(" · ")}</DialogDescription></DialogHeader>
    <div className="dialog-movie"><Poster url={movie.poster} title={movie.titulo} className="dialog-poster" /><div>
      {!personal && movie.nota !== null && <p className="text-sm flex items-center gap-2 mb-4"><Star size={16} className="text-rating fill-rating" /><strong>{movie.nota.toFixed(1)}<span className="font-normal text-muted-foreground"> / 10</span></strong><span className="text-xs text-muted-foreground">TMDB</span></p>}
      <p className="text-sm text-muted-foreground leading-relaxed">{movie.sinopse || "Sinopse não disponível para este filme."}</p>
      <h3 className="text-xs font-semibold mt-5 mb-2">Onde assistir</h3><p className="text-xs text-muted-foreground leading-relaxed">{movie.plataformas?.length ? movie.plataformas.join(" · ") : "Nenhuma plataforma informada pela API."}</p>
      <a href={`https://www.themoviedb.org/movie/${movie.tmdb_id}`} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground inline-flex items-center gap-1.5 mt-4 hover:text-foreground">Ver no TMDB <ExternalLink size={11} /></a>
    </div></div>
    <div className="border-t border-border pt-5">
      {saved?.status === "assistido" && <div><label htmlFor="personal-rating" className="form-label">Sua avaliação</label><div className="flex items-center gap-3"><Star size={19} className="text-rating" /><select id="personal-rating" className="form-input" value={rating ?? ""} onChange={(e) => setRating(e.target.value ? Number(e.target.value) : null)}><option value="">Sem avaliação</option>{Array.from({ length: 10 }, (_, i) => (i + 1) / 2).map((n) => <option key={n} value={n}>{n.toFixed(1).replace(".", ",")} estrelas</option>)}</select><Button disabled={busy || rating === saved.nota} onClick={() => actions.mutate({ type: "update", movie: saved, status: "assistido", rating })}>Salvar</Button></div></div>}
      <div className="flex flex-wrap gap-2 mt-4">
      {!saved && <><Button disabled={busy || !isSuccess} onClick={() => actions.mutate({ type: "add", movie, status: "assistir_mais_tarde" })}><Bookmark />Assistir mais tarde</Button><Button variant="outline" disabled={busy || !isSuccess} onClick={() => actions.mutate({ type: "add", movie, status: "assistido" })}><CircleCheck />Já assisti</Button></>}
      {saved && <><Button variant="outline" disabled={busy} onClick={() => actions.mutate({ type: "update", movie: saved, status: saved.status === "assistido" ? "assistir_mais_tarde" : "assistido", rating: null })}>{saved.status === "assistido" ? <Bookmark /> : <CircleCheck />}{saved.status === "assistido" ? "Mover para assistir mais tarde" : "Marcar como assistido"}</Button><Button variant="ghost" disabled={busy} onClick={() => setConfirm(true)} className="text-destructive"><Trash2 />Remover</Button></>}
      {busy && <Loader2 className="animate-spin size-5 self-center text-muted-foreground" />}
      </div>
      {!isSuccess && !saved && <p className="text-xs text-muted-foreground mt-3">Conecte sua coleção para adicionar este filme sem duplicações.</p>}
      {confirm && saved && <div className="mt-4 border-t border-border pt-4"><p className="text-sm mb-3">Remover “{movie.titulo}” e sua avaliação da coleção?</p><div className="flex gap-2"><Button variant="destructive" disabled={busy} onClick={() => actions.mutate({ type: "remove", movie: saved }, { onSuccess: onClose })}>Confirmar remoção</Button><Button variant="ghost" onClick={() => setConfirm(false)}>Cancelar</Button></div></div>}
    </div>
  </DialogContent></Dialog>;
}
export function MovieSkeletons() { return <div className="movie-grid" aria-label="Carregando filmes">{Array.from({ length: 5 }, (_, i) => <div key={i} className="animate-pulse"><div className="aspect-[2/3] bg-secondary rounded-md" /><div className="h-3 bg-secondary rounded mt-4 w-4/5" /><div className="h-2 bg-secondary rounded mt-3 w-1/3" /></div>)}</div>; }
