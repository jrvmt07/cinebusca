import { createFileRoute } from "@tanstack/react-router";
import { ExplorePage } from "@/features/movies/pages";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Explorar filmes | CineBusca" },
    { name: "description", content: "Descubra filmes, consulte onde assistir e organize sua próxima sessão no CineBusca." },
    { property: "og:title", content: "Explorar filmes | CineBusca" },
    { property: "og:description", content: "Grandes histórias e novas descobertas. Seu universo pessoal de cinema." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ExplorePage,
});
