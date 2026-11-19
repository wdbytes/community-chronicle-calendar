import { useState } from "react";
import { KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ChangePasswordDialog() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const reset = (o: boolean) => { setOpen(o); if (!o) { setPassword(""); setConfirm(""); setError(null); setDone(false); } };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(err.message || "Unable to change the password.");
    setDone(true); setPassword(""); setConfirm("");
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogTrigger asChild><Button variant="outline"><KeyRound />Change password</Button></DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>Choose a new password for your administrator account.</DialogDescription>
        </DialogHeader>
        {done ? (
          <p role="status" className="text-sm text-primary">Your password has been updated.</p>
        ) : (
          <form id="change-password" onSubmit={submit} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="cp-new">New password</Label>
              <Input id="cp-new" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} required /></div>
            <div className="space-y-2"><Label htmlFor="cp-confirm">Confirm new password</Label>
              <Input id="cp-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={busy} required /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>
        )}
        <DialogFooter>
          {done ? <Button onClick={() => reset(false)}>Close</Button> : <>
            <Button variant="ghost" onClick={() => reset(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" form="change-password" disabled={busy}>{busy ? "Saving…" : "Update password"}</Button>
          </>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
