import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bookmark, ChartNoAxesCombined, CircleCheck, Compass, Film, Loader2, RefreshCw, Search, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import cinema from "@/assets/cinema.png";
import { api } from "@/services/api";
import { movieStats, sortMovies } from "./domain";
import { AppShell, ConnectionNotice } from "./app-shell";
import { MovieCard, MovieSkeletons } from "./movie-card";
import { useApiConnection, useMovies } from "./use-movies";
function Empty({ title, text, kind = "search", children }: { title: string; text: string; kind?: "search" | "list" | "watched" | "stats"; children?: React.ReactNode }) {
  const Icon = kind === "list" ? Bookmark : kind === "watched" ? CircleCheck : kind === "stats" ? ChartNoAxesCombined : Search;
  return <div className="empty-state"><span className="empty-symbol"><Icon size={24} strokeWidth={1.4} /></span><h3>{title}</h3><p>{text}</p>{children && <div className="mt-4">{children}</div>}</div>;
}
export function ExplorePage() {
  const [input, setInput] = useState("");
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState("todos");
  const [showFilters, setShowFilters] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const { url } = useApiConnection();
  const collection = useMovies();
  const search = useQuery({ queryKey: ["search", url, term], queryFn: ({ signal }) => api.search(url, term, signal), enabled: !!term, retry: false, staleTime: 300000 });
  const results = search.data?.filter((m) => filter === "todos" || (m.genero ?? "").split(",").map((g) => g.trim()).includes(filter));
  const genres = [...new Set(search.data?.flatMap((m) => (m.genero ?? "").split(",").map((g) => g.trim()).filter(Boolean)))];
  const submit = (value: string) => { const clean = value.trim(); if (!clean) { searchRef.current?.focus(); return; } setInput(clean); setTerm(clean); setFilter("todos"); };
  return <AppShell>
    <div className="page-heading"><div><h1>Explorar</h1><p>Seu próximo filme favorito está aqui.</p></div><span className="eyebrow hidden md:flex items-center gap-2 mt-2"><Compass size={14} />DESCUBRA. ASSISTA. RELEMBRE.</span></div>
    <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="search-field"><Search size={19} className="text-muted-foreground shrink-0" /><input ref={searchRef} aria-label="Pesquisar filmes pelo título" placeholder="Qual história você quer descobrir hoje?" value={input} onChange={(e) => setInput(e.target.value)} maxLength={200} /><Button type="submit" disabled={search.isFetching} size="lg" className="px-4 h-9">{search.isFetching ? <Loader2 className="animate-spin" /> : <Search />}<span className="search-button-label">Buscar filme</span></Button></form>
    <div className="suggestions"><span>Uma boa história começa com:</span>{["Interestelar", "O Poderoso Chefão", "Duna", "Clube da Luta"].map((title) => <Button variant="suggestion" size="sm" key={title} className="h-6 text-[10px] px-2.5" onClick={() => submit(title)}>{title}</Button>)}</div>
    {!term && <section className="cinema-scene" aria-label="Seu universo de cinema"><img src={cinema} alt="Sala de cinema com poltronas de veludo vermelho" /><div className="cinema-copy"><div className="eyebrow"><Sparkles size={13} /> PARA QUEM AMA CINEMA</div><h2>Grandes histórias.<br />Novas descobertas.</h2><p>O próximo filme pode ficar com você para sempre.</p><Button variant="cinema" onClick={() => searchRef.current?.focus()}>Encontre seu próximo filme <ArrowRight /></Button></div><span className="cinema-index"><Film size={13} /> CINEBUSCA ORIGINAL</span></section>}
    <ConnectionNotice />
    <div className="section-heading"><h2>{term ? `Resultados para “${term}”` : "Sua próxima sessão"}{search.isSuccess && term && <span className="text-xs text-muted-foreground font-normal ml-3">{results?.length} filmes</span>}</h2>{term ? <Button variant="ghost" size="sm" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}><SlidersHorizontal />Filtrar</Button> : <Button asChild variant="link" size="sm"><Link to="/assistir-mais-tarde">Minha lista <ArrowRight /></Link></Button>}</div>
    {showFilters && term && <label className="flex items-center gap-3 text-xs text-muted-foreground mb-5">Gênero<select aria-label="Filtrar por gênero" className="form-input max-w-60" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="todos">Todos os gêneros</option>{genres.map((g) => <option key={g}>{g}</option>)}</select></label>}
    {term ? search.isFetching ? <MovieSkeletons /> : search.isError ? <Empty title="A busca não pôde ser concluída" text={search.error.message}><Button variant="outline" onClick={() => search.refetch()}><RefreshCw />Tentar novamente</Button></Empty> : results?.length ? <div className="movie-grid">{results.map((m) => <MovieCard movie={m} key={m.tmdb_id} />)}</div> : <Empty title="Nenhum filme encontrado" text="Tente outro título ou escolha um gênero diferente." /> : collection.isPending && !collection.isError ? <MovieSkeletons /> : collection.data?.some((m) => m.status === "assistir_mais_tarde") ? <div className="movie-grid">{collection.data.filter((m) => m.status === "assistir_mais_tarde").slice(0, 5).map((m) => <MovieCard movie={m} personal key={m.id} />)}</div> : <Empty title="Qual vai ser o próximo filme?" text="Busque um título e descubra uma história que vale a sua próxima sessão." />}
    <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground mt-7"><Film size={13} /><span>Informações e pôsteres fornecidos pela TMDB, através da sua API.</span></div>
  </AppShell>;
}
export function CollectionPage({ watched = false }: { watched?: boolean }) {
  const query = useMovies();
  const [sort, setSort] = useState("data");
  const [filter, setFilter] = useState("");
  const movies = sortMovies((query.data ?? []).filter((m) => m.status === (watched ? "assistido" : "assistir_mais_tarde") && m.titulo.toLocaleLowerCase("pt-BR").includes(filter.toLocaleLowerCase("pt-BR"))), sort);
  const count = query.data?.filter((m) => m.status === (watched ? "assistido" : "assistir_mais_tarde")).length;
  return <AppShell><div className="page-heading"><div><h1>{watched ? "Filmes assistidos" : "Assistir mais tarde"}</h1><p>{watched ? "As histórias que já fazem parte de você." : "Boas histórias esperando a hora certa."}</p></div><Button asChild variant="outline"><Link to="/"><PlusIcon />Explorar</Link></Button></div><ConnectionNotice />
    <div className="section-heading"><h2>{count === undefined ? "Sua coleção" : `${count} ${count === 1 ? "filme" : "filmes"}`}</h2><select aria-label="Ordenar filmes" className="form-input max-w-44" value={sort} onChange={(e) => setSort(e.target.value)}><option value="data">Mais recentes</option><option value="titulo">Título A–Z</option>{watched && <option value="nota">Melhor avaliação</option>}</select></div>
    {count !== undefined && count > 0 && <div className="search-field mb-6"><Search size={17} className="text-muted-foreground" /><input aria-label="Filtrar sua coleção" placeholder="Buscar na sua coleção..." value={filter} onChange={(e) => setFilter(e.target.value)} /></div>}
    {query.isError ? <Empty kind={watched ? "watched" : "list"} title="Sua coleção está indisponível" text="Reconecte sua API para ver os filmes salvos. Nenhum dado foi alterado."><Button variant="outline" onClick={() => query.refetch()}><RefreshCw />Tentar novamente</Button></Empty> : query.isPending ? <MovieSkeletons /> : movies.length ? <div className="movie-grid">{movies.map((m) => <MovieCard movie={m} personal key={m.id} />)}</div> : <Empty kind={watched ? "watched" : "list"} title={filter ? "Nenhum filme com esse título" : watched ? "Seu histórico começa com um filme" : "Sua próxima sessão começa aqui"} text={filter ? "Tente buscar outro título na coleção." : watched ? "Marque um filme como assistido e registre sua avaliação pessoal." : "Encontre um filme e guarde na sua lista para assistir depois."}><Button asChild><Link to="/"><Compass />Explorar filmes</Link></Button></Empty>}
  </AppShell>;
}
function PlusIcon() { return <Search size={15} />; }
export function DashboardPage() {
  const query = useMovies();
  const stats = query.data ? movieStats(query.data) : null;
  return <AppShell><div className="page-heading"><div><h1>Seu cinema em números</h1><p>Um olhar sobre as histórias que você coleciona.</p></div><ChartNoAxesCombined className="text-muted-foreground" size={25} /></div><ConnectionNotice />
    <div className="stats-strip">{[{ label: "Filmes assistidos", value: stats?.watched, icon: CircleCheck }, { label: "Para assistir", value: stats?.watchlist, icon: Bookmark }, { label: "Sua média", value: stats?.average?.toFixed(1).replace(".", ","), icon: Star }].map(({ label, value, icon: Icon }) => <div className="stat-item" key={label}><div className="stat-label"><Icon size={15} />{label}</div><div className="stat-number">{value ?? "—"}{label === "Sua média" && <span className="text-xs text-muted-foreground font-normal ml-2">/ 5</span>}</div></div>)}</div>
    <div className="section-heading"><h2>As suas melhores histórias</h2><span className="text-xs text-muted-foreground">{stats ? `${stats.rated} avaliações pessoais` : "Avaliações pessoais"}</span></div>
    {query.isPending ? <MovieSkeletons /> : stats?.top.length ? <div className="movie-grid">{stats.top.map((m) => <MovieCard key={m.id} movie={m} personal />)}</div> : <Empty kind="stats" title={query.isError ? "Seus números estão indisponíveis" : "Cada avaliação conta uma história"} text={query.isError ? "Conecte sua API para consultar as estatísticas reais da sua coleção." : "Avalie seus filmes assistidos para descobrir os destaques da sua coleção."}><Button asChild variant="outline"><Link to="/assistidos"><Star />Ver filmes assistidos</Link></Button></Empty>}
    {stats && stats.watched > 0 && <div className="border-t border-border mt-8 pt-7"><h2 className="text-lg font-semibold mb-5">Suas avaliações</h2><div className="space-y-3">{[5, 4, 3, 2, 1].map((n) => { const total = query.data?.filter((m) => m.status === "assistido" && m.nota !== null && Math.ceil(m.nota) === n).length ?? 0; return <div key={n} className="grid grid-cols-[40px_1fr_25px] gap-4 items-center text-xs text-muted-foreground"><span className="flex gap-1 items-center">{n}<Star size={11} className="text-rating" /></span><progress className="w-full h-2 accent-primary" max={Math.max(1, stats.rated)} value={total} aria-label={`${n} estrelas: ${total} filmes`} /><span className="text-right">{total}</span></div>; })}</div></div>}
  </AppShell>;
}
