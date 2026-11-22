import type { ReactNode } from "react";
import type { AdminEvent } from "@/lib/calendar-types";
import { dayKeyInTz, formatDayLong, formatTimeRange } from "@/lib/calendar-dates";
import { statusLabel } from "@/lib/admin-event-form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0 space-y-1">
    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
    <dd className="whitespace-pre-wrap break-words text-sm [overflow-wrap:anywhere]">{children || "—"}</dd>
  </div>;
}

function EventLink({ url }: { url: string | null }) {
  if (!url) return <>—</>;
  if (!/^https?:\/\//i.test(url)) return <>{url}</>;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{url}</a>;
}

export function AdminEventDetailDialog({ event, onClose }: { event: AdminEvent | null; onClose: () => void }) {
  return <Dialog open={event !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="max-h-[90dvh] w-[calc(100vw-1.5rem)] max-w-xl overflow-y-auto rounded-lg p-5 sm:p-6">
      {event && <>
        <DialogHeader className="text-left">
          <DialogTitle className="break-words pr-6 font-display text-xl leading-tight [overflow-wrap:anywhere]">{event.title}</DialogTitle>
          <DialogDescription>Event and submission details</DialogDescription>
        </DialogHeader>
        <dl className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Status"><Badge variant="outline">{statusLabel(event.status)}</Badge></Field>
          <Field label="Category">{event.category?.name}</Field>
          <Field label="Start date">{formatDayLong(dayKeyInTz(event.starts_at))}</Field>
          <Field label="End date">{event.ends_at ? formatDayLong(dayKeyInTz(event.ends_at)) : null}</Field>
          <Field label="Time">{formatTimeRange(event.starts_at, event.ends_at, event.all_day)}</Field>
          <Field label="All-day event">{event.all_day ? "Yes" : "No"}</Field>
          <Field label="Location">{event.location_name}</Field>
          <Field label="Full address">{event.address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{event.address}</a>}</Field>
          <Field label="Organizer">{event.organizer}</Field>
          <div className="min-w-0 sm:col-span-2"><Field label="Description">{event.description}</Field></div>
          <Field label="Registration URL"><EventLink url={event.registration_url} /></Field>
          <Field label="Website URL"><EventLink url={event.website_url} /></Field>
        </dl>
        <section className="min-w-0 border-t border-border pt-4">
          <h2 className="mb-3 font-display text-lg">Submitter</h2>
          <dl className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name">{event.submitted_by_name}</Field>
            <Field label="Email">{event.submitted_by_email && <a href={`mailto:${event.submitted_by_email}`} className="text-primary underline underline-offset-2">{event.submitted_by_email}</a>}</Field>
            <Field label="Organization">{event.submitted_by_organization}</Field>
            <Field label="Paid promotional interest">{event.promotion_interest ? <Badge variant="secondary">Interested</Badge> : "Not requested"}</Field>
          </dl>
        </section>
      </>}
    </DialogContent>
  </Dialog>;
}