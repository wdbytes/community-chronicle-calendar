import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, X, Eye, Pencil, Search, Trash2 } from "lucide-react";
import { AdminEventDetailDialog } from "./AdminEventDetailDialog";
import type { AdminEvent, Category, EventStatus } from "@/lib/calendar-types";
import { dayKeyInTz, formatDayLong, formatTimeRange } from "@/lib/calendar-dates";
import { STATUS_OPTIONS, statusLabel } from "@/lib/admin-event-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Props = {
  events: AdminEvent[];
  categories: Category[];
  busy: boolean;
  onEdit: (event: AdminEvent) => void;
  onDelete: (id: string) => void;
  onModerate: (id: string, status: "published" | "rejected") => void;
};

type SortKey = "title" | "starts_at" | "category" | "location" | "submitter" | "status";
const sortValue = (e: AdminEvent, k: SortKey): string => {
  if (k === "title") return e.title;
  if (k === "starts_at") return e.starts_at;
  if (k === "category") return e.category?.name ?? "";
  if (k === "location") return e.location_name ?? "";
  if (k === "submitter") return e.submitted_by_name ?? "";
  return statusLabel(e.status);
};

function statusVariant(s: EventStatus): "default" | "secondary" | "destructive" | "outline" {
  if (s === "published") return "default";
  if (s === "pending") return "secondary";
  if (s === "rejected") return "destructive";
  return "outline";
}

export function AdminEventsTable({ events, categories, busy, onEdit, onDelete, onModerate }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("starts_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("asc"); }
  };
  const header = (k: SortKey, label: string) => {
    const active = k === sortKey;
    const Icon = !active ? ArrowUpDown : sortDir === "asc" ? ArrowUp : ArrowDown;
    return (
      <TableHead aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
        <button type="button" onClick={() => toggleSort(k)} className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {label}<Icon className={`size-3.5 ${active ? "" : "opacity-50"}`} />
        </button>
      </TableHead>
    );
  };
  const [pendingDelete, setPendingDelete] = useState<AdminEvent | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailEvent = events.find((event) => event.id === detailId) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (q && !e.title.toLowerCase().includes(q)) return false;
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (categoryFilter === "none" && e.category_id !== null) return false;
      if (categoryFilter !== "all" && categoryFilter !== "none" && e.category_id !== categoryFilter) return false;
      return true;
    }).sort((a, b) => {
      const va = sortValue(a, sortKey), vb = sortValue(b, sortKey);
      if ((va === "") !== (vb === "")) return va === "" ? 1 : -1;
      const c = va.localeCompare(vb, undefined, { sensitivity: "base", numeric: true }) || a.starts_at.localeCompare(b.starts_at);
      return sortDir === "asc" ? c : -c;
    });
  }, [events, search, statusFilter, categoryFilter, sortKey, sortDir]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search events by title"
            placeholder="Search by title…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-40" aria-label="Filter by status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="sm:w-48" aria-label="Filter by category"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="none">No category</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <ul className="space-y-3 md:hidden" aria-label="Events">
        {filtered.length === 0 ? <li className="rounded-md border border-border py-10 text-center text-sm text-muted-foreground">{events.length === 0 ? "No events yet. Create the first one." : "No events match these filters."}</li>
        : filtered.map((e) => (
          <li key={e.id} className="space-y-2 rounded-md border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="break-words font-medium">{e.title}</p>{e.organizer && <p className="break-words text-xs text-muted-foreground">{e.organizer}</p>}</div>
              <Badge className="shrink-0" variant={statusVariant(e.status)}>{statusLabel(e.status)}</Badge>
            </div>
            <p className="text-sm">{formatDayLong(dayKeyInTz(e.starts_at))} <span className="text-muted-foreground">· {formatTimeRange(e.starts_at, e.ends_at, e.all_day)}</span></p>
            {(e.category || e.location_name) && <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {e.category && <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: e.category.color }} />{e.category.name}</span>}
              {e.location_name && <span className="break-words">{e.location_name}</span>}
            </p>}
            {(e.submitted_by_name || e.submitted_by_email) && <div className="text-xs text-muted-foreground">
              <span className="break-words">{e.submitted_by_name}</span>{e.submitted_by_email && <span className="block break-all">{e.submitted_by_email}</span>}
              {e.submitted_by_organization && <span className="block break-words">{e.submitted_by_organization}</span>}
              {e.promotion_interest && <Badge variant="outline" className="mt-1">Promo interest</Badge>}
            </div>}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="outline" className="h-10" onClick={() => setDetailId(e.id)} aria-label={`View details for ${e.title}`}><Eye />Details</Button>
              {e.status === "pending" && <>
                <Button size="sm" className="h-10" onClick={() => onModerate(e.id, "published")} disabled={busy} aria-label={`Approve ${e.title}`}><Check />Approve</Button>
                <Button size="sm" variant="outline" className="h-10" onClick={() => onModerate(e.id, "rejected")} disabled={busy} aria-label={`Reject ${e.title}`}><X />Reject</Button>
              </>}
              <Button size="sm" variant="outline" className="h-10" onClick={() => onEdit(e)} disabled={busy} aria-label={`Edit ${e.title}`}><Pencil />Edit</Button>
              <Button size="sm" variant="ghost" className="h-10 text-destructive" onClick={() => setPendingDelete(e)} disabled={busy} aria-label={`Delete ${e.title}`}><Trash2 />Delete</Button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {header("title", "Event")}
              {header("starts_at", "Date & time")}
              {header("category", "Category")}
              {header("location", "Location")}
              {header("submitter", "Submitter")}
              {header("status", "Status")}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {events.length === 0 ? "No events yet. Create the first one." : "No events match these filters."}
                </TableCell>
              </TableRow>
            ) : filtered.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="max-w-56">
                  <span className="block truncate font-medium">{e.title}</span>
                  {e.organizer && <span className="block truncate text-xs text-muted-foreground">{e.organizer}</span>}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <span className="block">{formatDayLong(dayKeyInTz(e.starts_at))}</span>
                  <span className="block text-xs text-muted-foreground">{formatTimeRange(e.starts_at, e.ends_at, e.all_day)}</span>
                </TableCell>
                <TableCell>
                  {e.category ? (
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: e.category.color }} />
                      {e.category.name}
                    </span>
                  ) : <span className="text-muted-foreground">—</span>}
                </TableCell>
                <TableCell className="max-w-40">
                  <span className="block truncate">{e.location_name ?? <span className="text-muted-foreground">—</span>}</span>
                </TableCell>
                <TableCell className="min-w-40 max-w-60">
                  <span className="block break-words">{e.submitted_by_name ?? "—"}</span>
                  {e.submitted_by_email && <span className="block break-all text-xs text-muted-foreground">{e.submitted_by_email}</span>}
                  {e.submitted_by_organization && <span className="block break-words text-xs text-muted-foreground">{e.submitted_by_organization}</span>}
                  {e.promotion_interest && <Badge variant="outline" className="mt-1">Promo interest</Badge>}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant(e.status)}>{statusLabel(e.status)}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" title="View event details" aria-label={`View details for ${e.title}`} onClick={() => setDetailId(e.id)}><Eye className="size-4" /></Button>
                    {e.status === "pending" && <>
                      <Button variant="outline" size="icon" title="Approve event" aria-label={`Approve ${e.title}`} onClick={() => onModerate(e.id, "published")} disabled={busy}><Check className="size-4 text-primary" /></Button>
                      <Button variant="outline" size="icon" title="Reject event" aria-label={`Reject ${e.title}`} onClick={() => onModerate(e.id, "rejected")} disabled={busy}><X className="size-4 text-destructive" /></Button>
                    </>}
                    <Button variant="ghost" size="icon" aria-label={`Edit ${e.title}`} onClick={() => onEdit(e)} disabled={busy}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${e.title}`} onClick={() => setPendingDelete(e)} disabled={busy}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {events.length} event{events.length === 1 ? "" : "s"}.
      </p>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(o) => { if (!o) setPendingDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              “{pendingDelete?.title}” will be permanently removed from the calendar. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={() => { if (pendingDelete) onDelete(pendingDelete.id); setPendingDelete(null); }}
            >
              Delete event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AdminEventDetailDialog event={detailEvent} onClose={() => setDetailId(null)} />
    </div>
  );
}
