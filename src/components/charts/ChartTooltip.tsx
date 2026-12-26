import type { ReactNode } from "react";

/** Khung chú thích khi rê chuột trên biểu đồ */
export function ChartTooltip({
  title,
  rows,
}: {
  title: ReactNode;
  rows: { label: string; value: ReactNode }[];
}) {
  return (
    <div className="rounded-md border border-border bg-popover px-2.5 py-2 text-xs shadow-pop">
      <p className="mb-0.5 font-medium">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex justify-between gap-4 text-ink-2">
          {r.label}
          <span className="font-medium text-foreground tabular-nums">{r.value}</span>
        </p>
      ))}
    </div>
  );
}
