<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep this app in the existing TanStack Start project, with content routes under `src/routes`; the preview and deployment require this bootstrap rather than a nested standalone Vite app.
- Centralize browser-to-FastAPI requests in `src/services/api.ts`; keep the existing external backend authoritative and avoid adding a replacement server or persistence layer.
- Keep movie contracts and pure validation/statistics in `src/features/movies/domain.ts`; this makes personal ratings and record IDs independently testable.
- Share movie query/mutation state and session-only API configuration through `MovieProvider` and TanStack Query; disable external reads until hydration because loopback addresses belong to the user's browser, not SSR.
- Define semantic visual tokens and shared layout styles in `src/styles.css`, with design-system Button variants for interactive controls; this keeps the cinematic theme consistent.
