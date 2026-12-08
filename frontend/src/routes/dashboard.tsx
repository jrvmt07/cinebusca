import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/movies/pages";
export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Seu cinema em números | CineBusca" },
    { name: "description", content: "Consulte suas estatísticas reais de filmes assistidos, lista e avaliações pessoais no CineBusca." },
    { property: "og:title", content: "Seu cinema em números | CineBusca" },
    { property: "og:description", content: "Um olhar sobre as histórias que você coleciona." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DashboardPage,
});
