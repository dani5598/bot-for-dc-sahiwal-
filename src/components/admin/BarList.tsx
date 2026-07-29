/**
 * Horizontal bar list — the readable default for ranked categorical data
 * (top services, common questions, language split). Bars are labelled inline
 * so the chart stays legible without a legend, and each row carries its value
 * as text so the data is available to screen readers.
 */
export function BarList({
  items,
  emptyMessage = "No data for this period yet.",
}: {
  items: { label: string; count: number }[];
  emptyMessage?: string;
}) {
  if (!items.length) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{item.label}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">{item.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
