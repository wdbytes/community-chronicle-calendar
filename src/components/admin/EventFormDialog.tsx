import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { AdminEvent, Category } from "@/lib/calendar-types";
import type { AdminEventInput } from "@/lib/admin-events.functions";
import { STATUS_OPTIONS, isoToDateInput, isoToLocalInput, localInputToIso } from "@/lib/admin-event-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: AdminEvent | null; // null => create
  categories: Category[];
  busy: boolean;
  error: string | null;
  onSubmit: (input: AdminEventInput) => void;
};

type FormState = {
  title: string;
  all_day: boolean;
  start: string; // datetime-local or date value, community zone wall time
  end: string;
  location_name: string;
  address: string;
  organizer: string;
  description: string;
  website_url: string;
  registration_url: string;
  category_id: string; // "" => none
  status: "published" | "pending" | "rejected";
};

function blankState(): FormState {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  const iso = isoToLocalInput(start.toISOString()).slice(0, 11) + "18:00";
  return {
    title: "", all_day: false, start: iso, end: "",
    location_name: "", address: "", organizer: "", description: "",
    website_url: "", registration_url: "", category_id: "", status: "published",
  };
}

function stateFromEvent(e: AdminEvent): FormState {
  return {
    title: e.title,
    all_day: e.all_day,
    start: e.all_day ? isoToDateInput(e.starts_at) : isoToLocalInput(e.starts_at),
    end: e.ends_at ? (e.all_day ? isoToDateInput(e.ends_at) : isoToLocalInput(e.ends_at)) : "",
    location_name: e.location_name ?? "",
    address: e.address ?? "",
    organizer: e.organizer ?? "",
    description: e.description ?? "",
    website_url: e.website_url ?? "",
    registration_url: e.registration_url ?? "",
    category_id: e.category_id ?? "",
    status: e.status === "draft" || e.status === "archived" ? "pending" : e.status,
  };
}

const emptyToNull = (s: string) => (s.trim() === "" ? null : s.trim());

export function EventFormDialog({ open, onOpenChange, event, categories, busy, error, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(blankState);
  const [validation, setValidation] = useState("");

  useEffect(() => {
    if (open) {
      setForm(event ? stateFromEvent(event) : blankState());
      setValidation("");
    }
  }, [open, event]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidation("");
    if (!form.start) { setValidation("Start date is required."); return; }
    const starts_at = localInputToIso(form.all_day ? `${form.start}T00:00` : form.start);
    let ends_at: string | null = null;
    if (form.end) {
      ends_at = localInputToIso(form.all_day ? `${form.end}T23:59` : form.end);
      if (ends_at < starts_at) { setValidation("End must be after the start."); return; }
    }
    onSubmit({
      title: form.title.trim(),
      starts_at,
      ends_at,
      all_day: form.all_day,
      description: emptyToNull(form.description),
      location_name: emptyToNull(form.location_name),
      address: emptyToNull(form.address),
      organizer: emptyToNull(form.organizer),
      website_url: emptyToNull(form.website_url),
      registration_url: emptyToNull(form.registration_url),
      category_id: form.category_id || null,
      status: form.status,
    });
  }

  const dateType = form.all_day ? "date" : "datetime-local";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{event ? "Edit event" : "New event"}</DialogTitle>
          <DialogDescription>
            {event ? "Update this event's details." : "Add a new event to the calendar."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ef-title">Title</Label>
            <Input id="ef-title" required maxLength={200} value={form.title} onChange={(e) => set("title", e.target.value)} disabled={busy} />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id="ef-allday" checked={form.all_day} onCheckedChange={(c) => set("all_day", c === true)} disabled={busy} />
            <Label htmlFor="ef-allday" className="font-normal">All-day event</Label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ef-start">{form.all_day ? "Start date" : "Starts"}</Label>
              <Input id="ef-start" type={dateType} required value={form.start} onChange={(e) => set("start", e.target.value)} disabled={busy} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ef-end">{form.all_day ? "End date (optional)" : "Ends (optional)"}</Label>
              <Input id="ef-end" type={dateType} value={form.end} onChange={(e) => set("end", e.target.value)} disabled={busy} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ef-category">Category</Label>
              <Select value={form.category_id} onValueChange={(v) => set("category_id", v)} disabled={busy}>
                <SelectTrigger id="ef-category"><SelectValue placeholder="No category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2">
                        <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ef-status">Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v as FormState["status"])} disabled={busy}>
                <SelectTrigger id="ef-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ef-location">Location</Label>
              <Input id="ef-location" maxLength={200} value={form.location_name} onChange={(e) => set("location_name", e.target.value)} disabled={busy} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ef-organizer">Organizer / host</Label>
              <Input id="ef-organizer" maxLength={200} value={form.organizer} onChange={(e) => set("organizer", e.target.value)} disabled={busy} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ef-address">Address</Label>
            <Input id="ef-address" maxLength={300} value={form.address} onChange={(e) => set("address", e.target.value)} disabled={busy} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ef-description">Description</Label>
            <Textarea id="ef-description" rows={4} maxLength={5000} value={form.description} onChange={(e) => set("description", e.target.value)} disabled={busy} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ef-website">Website URL</Label>
              <Input id="ef-website" type="text" inputMode="url" maxLength={500} placeholder="example.com" value={form.website_url} onChange={(e) => set("website_url", e.target.value)} disabled={busy} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ef-registration">Registration URL</Label>
              <Input id="ef-registration" type="text" inputMode="url" maxLength={500} placeholder="example.com" value={form.registration_url} onChange={(e) => set("registration_url", e.target.value)} disabled={busy} />
            </div>
          </div>

          {(validation || error) && (
            <p role="alert" className="text-sm text-destructive">{validation || error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {event ? "Save changes" : "Create event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
