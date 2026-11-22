import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { listCategories } from "@/lib/calendar.functions";
import { EventSubmissionForm } from "@/components/calendar/EventSubmissionForm";
import { Button } from "@/components/ui/button";
import vocLogo from "@/assets/voc-logo.png.asset.json";

const categoriesQuery = queryOptions({ queryKey: ["categories"], queryFn: () => listCategories(), staleTime: 300_000 });
export const Route = createFileRoute("/submit")({
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery),
  head: () => ({ meta: [
    { title: "Submit an Event — Community Calendar" },
    { name: "description", content: "Submit a local community event for administrator review and inclusion in the community calendar." },
    { property: "og:title", content: "Submit an Event — Community Calendar" },
    { property: "og:description", content: "Share a local event with the community. All submissions are reviewed before publication." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SubmitPage,
});
function SubmitPage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  return <main className="mx-auto min-h-screen max-w-3xl px-4 py-8 sm:px-6">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <img src={vocLogo.url} alt="The Voice of Orange County" width={720} height={469} className="h-8 w-auto shrink-0 object-contain" />
        <p className="font-display text-xs font-semibold uppercase text-brand-highlight">Community Calendar</p>
      </div>
      <Button variant="ghost" asChild><Link to="/"><CalendarDays />Public calendar</Link></Button>
    </div>
    <h1 className="mb-8 font-display text-3xl">Submit an Event</h1>
    <EventSubmissionForm categories={categories} />
  </main>;
}