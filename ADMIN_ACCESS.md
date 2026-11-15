# Administrator access foundation

- `/admin/login`: email/password login only, no registration form.
- `/admin`: client-only authentication gate followed by server-side role verification. Non-admin users receive an access-denied page; verified admins receive an access confirmation only, not a dashboard.
- `requireAdmin` in `src/lib/admin.functions.ts` authenticates the request and checks `has_role` through the caller's authenticated client. All future administrative server operations must use it. A route gate alone never authorizes an operation.
- Sign-out cancels active queries, clears cached data, signs out, and replaces navigation with `/admin/login`.

## Secure first administrator

1. Open Lovable Cloud **More → Users → Add user → Create new user**. Supply the administrator's real email and a strong password there, not in chat or source code. This creates a confirmed user and works with signup disabled.
2. Ask Lovable to assign the `admin` role to that exact account. The trusted management process must look up and verify the account ID first, then insert the matching ID and `admin` into `public.user_roles`. Never promote the first signup automatically or trust user metadata.
3. Sign in at `/admin/login` and confirm `/admin` shows authorized access. Share initial credentials securely; do not place passwords in repository files.

## Security boundaries

- `user_roles` references `auth.users` with cascading deletion and unique `(user_id, role)` pairs.
- RLS lets authenticated users SELECT only their own role rows. They have no INSERT, UPDATE, or DELETE privileges or policies. Anonymous users have no role-table privileges.
- `has_role` is a fixed-search-path SECURITY DEFINER function. Authenticated callers can check only their own ID; anonymous callers cannot execute it.
- Trusted service management can assign roles; no application endpoint assigns roles and no privileged credentials are imported into the browser.
- Existing category public reads and published-event public reads are unchanged. No existing event/category records are modified.

## Hosted signup setting and verification

Email/password is enabled. The hosted settings read during implementation showed public signup still enabled, email confirmation enabled, and anonymous accounts disabled. This app exposes no registration UI and ordinary signups cannot become administrators.

For a closed-account app, turn on **Disable sign-up** under **More → Users → Auth settings**. The available configuration tool rewrites unrelated security options without exposing their current values, so this setting was not silently changed. Backend account creation through Add user still works afterwards.

Verified: public-calendar access, unauthenticated `/admin` redirection, invalid-password rejection, mobile login fit, authorization rule tests, role grants and RLS. No auth accounts existed, so successful email login, authorized/non-admin signed-in access, and logout remain to be checked after a managed account is created.