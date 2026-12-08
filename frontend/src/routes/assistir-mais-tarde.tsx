import { createFileRoute } from "@tanstack/react-router";
import { CollectionPage } from "@/features/movies/pages";
export const Route = createFileRoute("/assistir-mais-tarde")({
  head: () => ({ meta: [
    { title: "Assistir mais tarde | CineBusca" },
    { name: "description", content: "Organize os filmes da sua próxima sessão e gerencie sua lista no CineBusca." },
    { property: "og:title", content: "Assistir mais tarde | CineBusca" },
    { property: "og:description", content: "Sua lista pessoal de filmes para assistir depois." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CollectionPage,
});
