import { createFileRoute } from "@tanstack/react-router";
import { CollectionPage } from "@/features/movies/pages";
export const Route = createFileRoute("/assistidos")({
  head: () => ({ meta: [
    { title: "Filmes assistidos | CineBusca" },
    { name: "description", content: "Relembre os filmes assistidos e registre suas avaliações pessoais no CineBusca." },
    { property: "og:title", content: "Filmes assistidos | CineBusca" },
    { property: "og:description", content: "Seu histórico de cinema e suas avaliações pessoais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WatchedPage,
});
function WatchedPage() { return <CollectionPage watched />; }
