import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const META = "Request a reset link or choose a new administrator password.";
export const Route = createFileRoute("/admin/reset-password")({
  head: () => ({ meta: [
    { title: "Reset Password — Community Calendar" },
    { name: "description", content: META },
    { property: "og:title", content: "Reset Password — Community Calendar" },
    { property: "og:description", content: META },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setRecovery(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function requestLink(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setMsg("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setBusy(false);
    // Same message either way so account existence is not revealed.
    if (error && error.status === 429) setError("Too many requests. Please wait a few minutes and try again.");
    else setMsg("If that email belongs to an administrator, a reset link is on its way. Check your inbox.");
  }

  async function setNew(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setBusy(false); return setError("Unable to update password. Request a new reset link and try again."); }
    await supabase.auth.signOut();
    setBusy(false);
    await navigate({ to: "/admin/login", replace: true });
  }

  return <main className="mx-auto min-h-screen max-w-md px-6 py-16">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community Calendar</p>
    <KeyRound className="mt-10 size-8 text-primary" />
    <h1 className="mt-4 font-display text-3xl">{recovery ? "Choose a new password" : "Reset password"}</h1>
    {recovery ? <form onSubmit={setNew} className="mt-8 space-y-5">
      <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} /></div>
      <div className="space-y-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={busy} /></div>
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>
    </form> : <form onSubmit={requestLink} className="mt-8 space-y-5">
      <p className="text-sm text-muted-foreground">Enter your administrator email and we’ll send a link to set a new password.</p>
      <div className="space-y-2"><Label htmlFor="reset-email">Email</Label><Input id="reset-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} /></div>
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
    </form>}
    {msg && <p role="status" className="mt-4 text-sm text-foreground">{msg}</p>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <Button variant="link" className="mt-6 px-0" asChild><Link to="/admin/login">Back to sign in</Link></Button>
  </main>;
}
