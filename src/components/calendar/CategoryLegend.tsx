import type { Category } from "@/lib/calendar-types";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export function CategoryLegend({ categories, disabled, onToggle, onSelectAll, onClearAll }: {
  categories: Category[];
  disabled: ReadonlySet<string>;
  onToggle: (id: string, enabled: boolean) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}) {
  return (
    <div className="space-y-1">
    <div className="flex flex-wrap gap-1">
      <Button variant="ghost" size="sm" onClick={onSelectAll}>Select All</Button>
      <Button variant="ghost" size="sm" onClick={onClearAll}>Clear All</Button>
    </div>
    <ul aria-label="Event categories" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {categories.map((c) => (
        <li key={c.id} title={c.description ?? undefined}>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5">
          <Checkbox checked={!disabled.has(c.id)} onCheckedChange={(checked) => onToggle(c.id, checked === true)} aria-label={c.name} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
          {c.name}
          </label>
        </li>
      ))}
    </ul>
    </div>
  );
}
