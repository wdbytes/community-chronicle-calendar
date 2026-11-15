import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  beforeLoad: () => { throw redirect({ to: "/admin/login", replace: true }); },
  head: () => ({ meta: [
    { title: "Sign In — Community Calendar" },
    { name: "description", content: "Secure administrator sign-in for the community calendar." },
    { property: "og:title", content: "Sign In — Community Calendar" },
    { property: "og:description", content: "Secure administrator sign-in for the community calendar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
});