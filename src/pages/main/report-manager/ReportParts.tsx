import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export interface Stat {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}

/** Hàng số liệu chính ở đầu trang báo cáo */
export function StatRow({ stats, loading }: { stats: Stat[]; loading: boolean }) {
  return (
    <dl className="grid shrink-0 grid-cols-2 gap-px border-b border-border bg-border lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-background px-5 py-4">
          <dt className="text-ink-2">{s.label}</dt>
          <dd className="mt-0.5 text-xl font-semibold tabular-nums">
            {loading ? <Skeleton className="my-1 h-6 w-24" /> : s.value}
          </dd>
          <dd className="mt-0.5 min-h-4 text-xs text-muted-foreground">{!loading && s.note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ChartBlock({
  title,
  loading,
  className,
  children,
}: {
  title: string;
  loading: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 bg-background px-5 py-4", className)}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {loading ? <Skeleton className="h-40" /> : children}
    </section>
  );
}
