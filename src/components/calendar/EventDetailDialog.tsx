import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CalendarEvent } from "@/lib/calendar-types";
import { eventColor } from "@/lib/calendar-types";
import { dayKeyInTz, formatDayLong, formatTimeRange } from "@/lib/calendar-dates";
import { Building2, Clock, ExternalLink, MapPin } from "lucide-react";

export function EventDetailDialog({ event, onClose }: { event: CalendarEvent | null; onClose: () => void }) {
  return (
    <Dialog open={!!event} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto p-5 sm:p-6">
        {event && (
          <>
            <DialogHeader>
              {event.category && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-foreground"
                  style={{ backgroundColor: `color-mix(in oklab, ${eventColor(event)} 18%, var(--card))` }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: eventColor(event) }} />
                  {event.category.name}
                </span>
              )}
              <DialogTitle className="break-words pr-6 font-display text-xl leading-tight sm:text-2xl">{event.title}</DialogTitle>
              <DialogDescription className="sr-only">Event details</DialogDescription>
            </DialogHeader>
            <dl className="space-y-3 text-sm">
              <Row icon={<Clock className="h-4 w-4" />}>
                <div className="font-medium text-foreground">{formatDayLong(dayKeyInTz(event.starts_at))}</div>
                <div className="text-muted-foreground">{formatTimeRange(event.starts_at, event.ends_at, event.all_day)}</div>
              </Row>
              {(event.location_name || event.address) && (
                <Row icon={<MapPin className="h-4 w-4" />}>
                  {event.location_name && <div className="font-medium text-foreground">{event.location_name}</div>}
                  {event.address && (
                    <a className="text-muted-foreground underline-offset-2 hover:underline" target="_blank" rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`}>{event.address}</a>
                  )}
                </Row>
              )}
              {event.organizer && <Row icon={<Building2 className="h-4 w-4" />}><div className="text-foreground">Hosted by {event.organizer}</div></Row>}
            </dl>
            {event.description && <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{event.description}</p>}
            {(event.registration_url || event.website_url) && (
              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap">
                {event.registration_url && (
                  <Button asChild className="h-11 sm:h-9"><a href={event.registration_url} target="_blank" rel="noreferrer">Register <ExternalLink /></a></Button>
                )}
                {event.website_url && (
                  <Button asChild variant="outline" className="h-11 sm:h-9"><a href={event.website_url} target="_blank" rel="noreferrer">Website <ExternalLink /></a></Button>
                )}
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div>{children}</div>
    </div>
  );
}
