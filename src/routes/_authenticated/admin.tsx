import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CalendarDays, Plus, ShieldX } from "lucide-react";
import { checkAdminAccess, getAdminIdentity } from "@/lib/admin.functions";
import {
  createAdminEvent, deleteAdminEvent, listAdminEvents, updateAdminEvent, moderateAdminEvent,
  type AdminEventInput,
} from "@/lib/admin-events.functions";
import { listCategories } from "@/lib/calendar.functions";
import type { AdminEvent } from "@/lib/calendar-types";
import { AdminSignOut } from "@/components/admin/AdminSignOut";
import { ChangePasswordDialog } from "@/components/admin/ChangePasswordDialog";
import { AdminEventsTable } from "@/components/admin/AdminEventsTable";
import { EventFormDialog } from "@/components/admin/EventFormDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const adminEventsQuery = queryOptions({ queryKey: ["admin-events"], queryFn: () => listAdminEvents() });
const categoriesQuery = queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() });

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const access = await checkAdminAccess();
    if (!access.allowed) return { adminAllowed: false };
    await getAdminIdentity();
    return { adminAllowed: true };
  },
  loader: ({ context }) => {
    context.queryClient.prefetchQuery(categoriesQuery);
  },
  head: () => ({ meta: [
    { title: "Administrator Dashboard — Community Calendar" },
    { name: "description", content: "Private administrator dashboard for managing community calendar events." },
    { property: "og:title", content: "Administrator Dashboard — Community Calendar" },
    { property: "og:description", content: "Private administrator dashboard for managing community calendar events." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminPage,
});

function AdminPage() {
  const { adminAllowed } = Route.useRouteContext();
  return adminAllowed ? <AdminDashboard /> : <AccessDenied />;
}

function AccessDenied() {
  return <main className="mx-auto min-h-screen max-w-xl px-6 py-16">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community Calendar</p>
    <ShieldX className="mt-10 size-8 text-primary" />
    <h1 className="mt-4 font-display text-3xl">Access denied</h1>
    <p className="mt-3 text-muted-foreground">This account does not have administrator access.</p>
    <div className="mt-8 flex flex-wrap items-start gap-3">
      <AdminSignOut />
      <Button variant="ghost" asChild><Link to="/">Public calendar</Link></Button>
    </div>
  </main>;
}

function AdminDashboard() {
  const queryClient = useQueryClient();
  const { data: events } = useSuspenseQuery(adminEventsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);

  const createFn = useServerFn(createAdminEvent);
  const updateFn = useServerFn(updateAdminEvent);
  const deleteFn = useServerFn(deleteAdminEvent);
  const moderateFn = useServerFn(moderateAdminEvent);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const invalidate = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin-events"] }),
    queryClient.invalidateQueries({ queryKey: ["events"] }),
  ]);

  const saveMutation = useMutation({
    mutationFn: async ({ input, id }: { input: AdminEventInput; id: string | null }) => {
      if (id) await updateFn({ data: { id, event: input } });
      else await createFn({ data: input });
    },
    onSuccess: () => {
      setDialogOpen(false);
      setEditing(null);
      setFormError(null);
      void invalidate();
    },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Unable to save the event."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => { setActionError(null); void invalidate(); },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Unable to delete the event."),
  });

  const moderateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "published" | "rejected" }) => moderateFn({ data: { id, status } }),
    onSuccess: () => { setActionError(null); void invalidate(); },
    onError: () => setActionError("Unable to review this event. Refresh and try again."),
  });
  const busy = saveMutation.isPending || deleteMutation.isPending || moderateMutation.isPending;

  return <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community Calendar</p>
        <h1 className="mt-2 font-display text-3xl">Event management</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create, edit, approve, and remove calendar events.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" asChild><Link to="/"><CalendarDays />Public calendar</Link></Button>
        <ChangePasswordDialog />
        <AdminSignOut />
      </div>
    </div>

    <div className="mt-8 flex items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3"><h2 className="text-lg font-semibold">Events</h2><Badge variant="secondary" aria-live="polite">Pending Review: {events.filter((e) => e.status === "pending").length}</Badge></div>
      <Button onClick={() => { setEditing(null); setFormError(null); setDialogOpen(true); }}>
        <Plus />New event
      </Button>
    </div>

    {actionError && <p role="alert" className="mt-4 text-sm text-destructive">{actionError}</p>}

    <div className="mt-4">
      <AdminEventsTable
        events={events}
        categories={categories}
        busy={busy}
        onEdit={(e) => { setEditing(e); setFormError(null); setDialogOpen(true); }}
        onDelete={(id) => deleteMutation.mutate(id)}
        onModerate={(id, status) => moderateMutation.mutate({ id, status })}
      />
    </div>

    <EventFormDialog
      open={dialogOpen}
      onOpenChange={setDialogOpen}
      event={editing}
      categories={categories}
      busy={saveMutation.isPending}
      error={formError}
      onSubmit={(input) => saveMutation.mutate({ input, id: editing?.id ?? null })}
    />
  </main>;
}
