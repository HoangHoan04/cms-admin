import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export interface InfoItem {
  label: string;
  value?: ReactNode;
  mono?: boolean;
  hidden?: boolean;
}

/** Danh sách "nhãn: giá trị" trong khung chi tiết */
export function InfoList({
  title,
  items,
  className,
}: {
  title?: string;
  items: InfoItem[];
  className?: string;
}) {
  return (
    <section className={className}>
      {title && <h3 className="mb-2 font-semibold">{title}</h3>}
      <dl>
        {items
          .filter((i) => !i.hidden)
          .map((i) => {
            const empty = i.value === undefined || i.value === null || i.value === "";
            return (
              <div key={i.label} className="flex min-h-[34px] items-start gap-3 py-[7px]">
                <dt className="w-32 shrink-0 text-muted-foreground">{i.label}</dt>
                <dd
                  className={cn(
                    "min-w-0 flex-1 break-words",
                    i.mono && !empty && "font-mono text-xs leading-5",
                    empty && "text-muted-foreground",
                  )}
                >
                  {empty ? "Chưa có" : i.value}
                </dd>
              </div>
            );
          })}
      </dl>
    </section>
  );
}
