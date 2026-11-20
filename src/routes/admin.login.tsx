import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { LockKeyhole, LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { checkAdminAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminSignOut } from "@/components/admin/AdminSignOut";
import { useAdminIdentity } from "@/lib/admin-auth-context";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [
    { title: "Administrator Login — Community Calendar" },
    { name: "description", content: "Email and password sign-in for authorized community calendar administrators." },
    { property: "og:title", content: "Administrator Login — Community Calendar" },
    { property: "og:description", content: "Email and password sign-in for authorized community calendar administrators." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminLogin,
});

function AdminLogin() {
  const authUser = useAdminIdentity();
  const navigate = useNavigate();
  const verifyAccess = useServerFn(checkAdminAccess);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enter() {
    setBusy(true);
    setError("");
    try {
      const access = await verifyAccess();
      if (!access.allowed) { setError("This account does not have administrator access."); return; }
      await navigate({ to: "/admin", replace: true });
    } catch { setError("Unable to verify administrator access. Please try again."); }
    finally { setBusy(false); }
  }
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setPassword("");
      if (result.error) { setError("Unable to sign in. Check your email and password."); return; }
      await enter();
    } catch { setError("Unable to sign in. Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto min-h-screen max-w-md px-6 py-16">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community Calendar</p>
    <LockKeyhole className="mt-10 size-8 text-primary" />
    <h1 className="mt-4 font-display text-3xl">Administrator login</h1>
    {authUser ? <div className="mt-8 space-y-4">
      <p className="break-words text-sm text-muted-foreground">Signed in as {authUser.email}</p>
      <Button onClick={enter} disabled={busy}><LogIn />{busy ? "Checking access…" : "Continue"}</Button>
      <AdminSignOut />
    </div> : <form onSubmit={signIn} className="mt-8 space-y-5">
      <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} /></div>
      <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} /></div>
      <Button type="submit" className="w-full" disabled={busy}><LogIn />{busy ? "Signing in…" : "Sign in"}</Button>
      <Link to="/admin/reset-password" className="block text-sm text-primary underline-offset-2 hover:underline">Forgot password?</Link>
    </form>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <Button variant="link" className="mt-6 px-0" asChild><Link to="/">Back to public calendar</Link></Button>
  </main>;
}