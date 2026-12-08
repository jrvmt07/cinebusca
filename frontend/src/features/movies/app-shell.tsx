import { Link, useRouterState } from "@tanstack/react-router";
import { Bookmark, CircleCheck, Clapperboard, Compass, ChartNoAxesCombined, ChevronRight, Settings2, ArrowUpRight, PlugZap, Film } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useApiConnection, useMovies } from "./use-movies";
const links = [
  { to: "/", label: "Explorar", mobile: "Explorar", icon: Compass },
  { to: "/assistir-mais-tarde", label: "Assistir mais tarde", mobile: "Minha lista", icon: Bookmark },
  { to: "/assistidos", label: "Filmes assistidos", mobile: "Assistidos", icon: CircleCheck },
  { to: "/dashboard", label: "Dashboard", mobile: "Dashboard", icon: ChartNoAxesCombined },
] as const;
function Brand({ mobile = false }: { mobile?: boolean }) {
  return <Link to="/" className={`brand ${mobile ? "mobile-brand hidden" : ""}`} aria-label="CineBusca — Explorar"><span className="brand-mark"><Clapperboard size={21} strokeWidth={2.2} /></span><span>CineBusca<span className="brand-dot">.</span></span></Link>;
}
export function ConnectionSettings({ trigger = "icon" }: { trigger?: "icon" | "text" }) {
  const [open, setOpen] = useState(false);
  const { url, setUrl } = useApiConnection();
  const [draft, setDraft] = useState(url);
  const [error, setError] = useState("");
  return <>
    <Button variant="ghost" size={trigger === "icon" ? "icon" : "sm"} title="Configurar conexão com a API" aria-label="Configurar conexão com a API" onClick={() => { setDraft(url); setError(""); setOpen(true); }}><Settings2 />{trigger === "text" && "Configurar"}</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Conexão com a API</DialogTitle><DialogDescription>Conecte o CineBusca ao seu backend FastAPI.</DialogDescription></DialogHeader>
      <form onSubmit={(event) => { event.preventDefault(); try { const parsed = new URL(draft); if (!["http:", "https:"].includes(parsed.protocol)) throw new Error(); setUrl(draft.trim().replace(/\/$/, "")); setOpen(false); } catch { setError("Informe um endereço HTTP ou HTTPS válido."); } }}>
        <label htmlFor="api-url" className="form-label">Endereço do backend</label><input id="api-url" type="url" required value={draft} onChange={(e) => setDraft(e.target.value)} className="form-input" />
        <p className="text-xs text-muted-foreground leading-relaxed mt-3">127.0.0.1 aponta para o computador de quem está usando o navegador. Na prévia HTTPS, use uma API HTTPS acessível e permita a origem da prévia no CORS. Este endereço vale para esta sessão; para fixá-lo, configure VITE_API_URL.</p>
        {error && <p role="alert" className="text-destructive text-xs mt-3">{error}</p>}
        <Button type="submit" className="mt-5 w-full"><PlugZap />Conectar à API</Button>
      </form>
    </DialogContent></Dialog>
  </>;
}
export function ConnectionNotice() {
  const movies = useMovies();
  if (!movies.isError) return null;
  return <div className="connection-notice" role="status"><div className="flex gap-3"><PlugZap size={17} className="text-muted-foreground shrink-0 mt-0.5" /><div><span>Sua coleção está offline</span><p>Não foi possível conectar ao backend de filmes.</p></div></div><ConnectionSettings trigger="text" /></div>;
}
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data, isSuccess, isFetching } = useMovies();
  const current = links.find((link) => link.to === pathname) ?? links[0];
  return <div>
    <aside className="app-sidebar"><Brand /><div className="nav-label">SEU UNIVERSO DE FILMES</div><nav aria-label="Navegação principal">{links.map(({ to, label, mobile, icon: Icon }) => <Link key={to} to={to} className={`nav-link ${pathname === to ? "active" : ""}`} aria-current={pathname === to ? "page" : undefined}><Icon /><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{mobile}</span>{data && to === "/assistir-mais-tarde" && <span className="nav-counter">{data.filter((m) => m.status === "assistir_mais_tarde").length}</span>}{data && to === "/assistidos" && <span className="nav-counter">{data.filter((m) => m.status === "assistido").length}</span>}</Link>)}</nav>
    <div className="sidebar-bottom"><div className="sidebar-note"><Film size={20} className="text-muted-foreground mb-3" /><p>Mais que filmes.<br /><strong>Histórias que ficam.</strong></p></div><div className="flex items-center gap-3 px-3"><span className="flex size-8 items-center justify-center rounded-full bg-secondary"><Clapperboard size={15} className="text-muted-foreground" /></span><div><p className="text-xs font-medium">Minha coleção</p><p className="text-[10px] text-muted-foreground mt-1">Seu espaço de cinema</p></div></div></div>
    </aside>
    <div className="app-body"><header className="app-topbar"><Brand mobile /><div className="breadcrumb"><Clapperboard size={15} /><span>Minha coleção</span><ChevronRight size={12} /><span>{current.label}</span></div><div className="flex items-center gap-4"><span className="flex items-center gap-2 text-[10px] text-muted-foreground"><span className={`connection-dot ${isSuccess ? "connected" : ""}`} />{isFetching ? "Conectando" : isSuccess ? "API conectada" : "API desconectada"}</span><ConnectionSettings /></div></header>
      <main className="page-content animate-enter">{children}<footer className="page-footer"><span>CineBusca <span className="text-primary">/</span> Cada filme, uma nova história.</span><span className="flex items-center gap-1.5">Cinema sem limites <ArrowUpRight size={12} /></span></footer></main>
    </div>
  </div>;
}
