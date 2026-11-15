import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ShieldX } from "lucide-react";
import { checkAdminAccess, getAdminIdentity } from "@/lib/admin.functions";
import { AdminSignOut } from "@/components/admin/AdminSignOut";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const access = await checkAdminAccess();
    if (!access.allowed) return { adminAllowed: false };
    await getAdminIdentity();
    return { adminAllowed: true };
  },
  head: () => ({ meta: [
    { title: "Administrator Access — Community Calendar" },
    { name: "description", content: "Private administrator access for the community calendar." },
    { property: "og:title", content: "Administrator Access — Community Calendar" },
    { property: "og:description", content: "Private administrator access for the community calendar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminAccessPage,
});

function AdminAccessPage() {
  const { adminAllowed } = Route.useRouteContext();
  const Icon = adminAllowed ? ShieldCheck : ShieldX;
  return <main className="mx-auto min-h-screen max-w-xl px-6 py-16">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community Calendar</p>
    <Icon className="mt-10 size-8 text-primary" />
    <h1 className="mt-4 font-display text-3xl">{adminAllowed ? "Administrator access verified" : "Access denied"}</h1>
    <p className="mt-3 text-muted-foreground">{adminAllowed ? "You are signed in as an authorized administrator." : "This account does not have administrator access."}</p>
    <div className="mt-8 flex flex-wrap items-start gap-3">
      <AdminSignOut />
      <Button variant="ghost" asChild><Link to="/">Public calendar</Link></Button>
    </div>
  </main>;
}