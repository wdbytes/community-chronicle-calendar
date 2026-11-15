import type { Category } from "@/lib/calendar-types";

export function CategoryLegend({ categories }: { categories: Category[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
      {categories.map((c) => (
        <li key={c.id} className="inline-flex items-center gap-1.5" title={c.description ?? undefined}>
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
          {c.name}
        </li>
      ))}
    </ul>
  );
}
