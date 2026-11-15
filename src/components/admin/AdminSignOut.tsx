import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function AdminSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function signOut() {
    setBusy(true);
    setError(false);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const result = await supabase.auth.signOut();
      if (result.error) throw result.error;
      await navigate({ to: "/admin/login", replace: true });
    } catch {
      setError(true);
    } finally { setBusy(false); }
  }
  return <div>
    <Button variant="outline" onClick={signOut} disabled={busy}><LogOut />{busy ? "Signing out…" : "Sign out"}</Button>
    {error && <p role="alert" className="mt-2 text-sm text-destructive">Unable to sign out. Please try again.</p>}
  </div>;
}