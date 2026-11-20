import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { Category } from "@/lib/calendar-types";
import { localInputToIso } from "@/lib/admin-event-form";
import { publicSubmissionSchema } from "@/lib/event-submission";
import { submitPublicEvent } from "@/lib/event-submission.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function EventSubmissionForm({ categories }: { categories: Category[] }) {
  const send = useServerFn(submitPublicEvent);
  const [allDay, setAllDay] = useState(false);
  const [category, setCategory] = useState("");
  const [promo, setPromo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const fields = new FormData(event.currentTarget);
    const text = (name: string) => String(fields.get(name) ?? "").trim();
    const optional = (name: string) => text(name) || null;
    try {
      if (!text("start")) throw new Error("Start date is required.");
      const input = publicSubmissionSchema.parse({
        title: text("title"), category_id: category, all_day: allDay,
        starts_at: localInputToIso(allDay ? `${text("start")}T00:00` : text("start")),
        ends_at: text("end") ? localInputToIso(allDay ? `${text("end")}T23:59` : text("end")) : null,
        location_name: text("location_name"), organizer: text("organizer"), description: text("description"),
        website_url: optional("website_url"), registration_url: optional("registration_url"),
        submitted_by_name: text("submitted_by_name"), submitted_by_email: text("submitted_by_email"),
        submitted_by_organization: optional("submitted_by_organization"), company_website: text("company_website"), promotion_interest: promo,
      });
      setBusy(true);
      await send({ data: input });
      setComplete(true);
    } catch (e) {
      setError(e && typeof e === "object" && "issues" in e
        ? (e as { issues: { message: string }[] }).issues[0]?.message ?? "Check your event details."
        : e instanceof Error ? e.message : "Unable to submit your event. Please try again.");
    } finally { setBusy(false); }
  }

  if (complete) return <section className="py-10 space-y-5" aria-live="polite">
    <CheckCircle2 className="size-10 text-primary" />
    <h2 className="font-display text-2xl">Event submitted</h2>
    <p className="text-muted-foreground">Thank you. Your event is pending administrator review and will appear on the calendar only after approval.</p>
    <Button asChild><Link to="/">Back to calendar</Link></Button>
  </section>;

  return <form onSubmit={submit} className="space-y-6">
    <fieldset disabled={busy} className="space-y-5">
      <legend className="mb-4 text-lg font-semibold">Event details</legend>
      <div className="space-y-2"><Label htmlFor="sub-title">Event title</Label><Input id="sub-title" name="title" required maxLength={200} /></div>
      <div className="space-y-2"><Label htmlFor="sub-category">Category</Label>
        <Select value={category} onValueChange={setCategory} disabled={busy}>
          <SelectTrigger id="sub-category"><SelectValue placeholder="Choose a category" /></SelectTrigger>
          <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2"><Checkbox id="sub-all-day" checked={allDay} onCheckedChange={(v) => setAllDay(v === true)} /><Label htmlFor="sub-all-day">All-day event</Label></div>
      <div className="grid gap-5 sm:grid-cols-2" key={allDay ? "date" : "time"}>
        <div className="min-w-0 space-y-2"><Label htmlFor="sub-start">{allDay ? "Start date" : "Start date and time"}</Label><Input className="min-w-0" id="sub-start" name="start" type={allDay ? "date" : "datetime-local"} required /></div>
        <div className="min-w-0 space-y-2"><Label htmlFor="sub-end">{allDay ? "End date (optional)" : "End date and time (optional)"}</Label><Input className="min-w-0" id="sub-end" name="end" type={allDay ? "date" : "datetime-local"} /></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="sub-location">Location</Label><Input id="sub-location" name="location_name" required maxLength={200} /></div>
        <div className="space-y-2"><Label htmlFor="sub-organizer">Organizer / organization</Label><Input id="sub-organizer" name="organizer" required maxLength={200} /></div>
      </div>
      <div className="space-y-2"><Label htmlFor="sub-description">Description</Label><Textarea id="sub-description" name="description" required rows={5} maxLength={5000} /></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="sub-website">Website URL (optional)</Label><Input id="sub-website" name="website_url" type="text" inputMode="url" autoComplete="url" placeholder="example.com" maxLength={500} /></div>
        <div className="space-y-2"><Label htmlFor="sub-registration">Registration URL (optional)</Label><Input id="sub-registration" name="registration_url" type="text" inputMode="url" autoComplete="url" placeholder="example.com" maxLength={500} /></div>
      </div>
    </fieldset>
    <fieldset disabled={busy} className="space-y-5 border-t border-border pt-5">
      <legend className="text-lg font-semibold">Your contact details</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="sub-name">Submitter name</Label><Input id="sub-name" name="submitted_by_name" autoComplete="name" required maxLength={100} /></div>
        <div className="space-y-2"><Label htmlFor="sub-email">Submitter email</Label><Input id="sub-email" name="submitted_by_email" type="email" autoComplete="email" required maxLength={255} /></div>
      </div>
      <div className="space-y-2"><Label htmlFor="sub-organization">Submitter organization (optional)</Label><Input id="sub-organization" name="submitted_by_organization" autoComplete="organization" maxLength={200} /></div>
      <div className="flex items-start gap-3"><Checkbox id="sub-promo" className="mt-0.5" checked={promo} onCheckedChange={(v) => setPromo(v === true)} /><Label htmlFor="sub-promo" className="font-normal leading-snug">I’m interested in learning about paid promotional options to give my event greater visibility on the calendar.</Label></div>
    </fieldset>
    <div hidden aria-hidden="true"><Label htmlFor="sub-company">Company website</Label><Input id="sub-company" name="company_website" tabIndex={-1} autoComplete="off" maxLength={200} /></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex flex-col gap-3 sm:flex-row"><Button type="submit" className="h-11 sm:h-9" disabled={busy || categories.length === 0}>{busy ? <Loader2 className="animate-spin" /> : <Send />}{busy ? "Submitting…" : "Submit event"}</Button><Button variant="outline" className="h-11 sm:h-9" asChild><Link to="/">Cancel</Link></Button></div>
  </form>;
}