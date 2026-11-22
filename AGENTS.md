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

## Project rules
- Calendar date math uses one fixed community time zone (`CALENDAR_TZ` in src/lib/calendar-dates.ts) so SSR and browser render the same days.
- Public reads go through server functions with the publishable client; RLS exposes only `status = 'published'` events. Future admin writes should use authenticated server functions plus a `user_roles` table.
- Event colors come from their category; events never store their own color.
- Category visibility is filtered once before building the shared day map so Month and Agenda always agree without changing stored events.
- Date-picker selections use community-zone day keys and the existing month navigation; Agenda includes an empty selected-day section so any chosen date can be reached.
- Administrator pages live under the client-only authenticated layout; /auth redirects to /admin/login so the managed gate retains its standard sign-in target.
- Every administrative server operation must use requireAdmin from admin.functions.ts; it verifies the authenticated caller's database role on every request and fails closed.
- Roles are read-own only and assigned through trusted Cloud management; no public signup, role assignment endpoint, profile table, or metadata-based privileges.
- One root auth listener refreshes verified identity through a shared React context for login/logout controls; permission checks remain on the server.
- Public intake uses a strict shared schema and honeypot, then a narrowly scoped privileged insert with forced pending status; anonymous database writes remain forbidden.
- Submitter columns have no anonymous or authenticated SELECT grants; only the requireAdmin-protected list uses privileged reads so direct public queries cannot disclose contacts of published events.
- Quick moderation updates only existing pending rows and invalidates both administrative and public event caches to prevent duplicate publication and stale views.
- Password recovery uses a dedicated /admin/reset-password page that requests the email link and, in recovery mode, sets the new password then signs out to the login page.
- Promotion interest is a private submitter field like contact columns: never granted to public roles.
- Shared brand typography and palette live in global semantic tokens; public headers import the CDN logo pointer so original artwork stays unchanged.
- Admin detail dialogs use the existing protected event list by ID; this keeps private details current without extra requests or public exposure.
