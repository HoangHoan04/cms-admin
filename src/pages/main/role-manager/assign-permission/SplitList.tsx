import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface SplitListItem {
  id: string;
  label: string;
  icon: ReactNode;
  count?: number;
}

/** Cột chọn mục bên trái, nội dung của mục bên phải */
export default function SplitList({
  label,
  items,
  activeId,
  onSelect,
  children,
}: {
  label: string;
  items: SplitListItem[];
  activeId?: string;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full max-md:flex-col">
      <nav
        aria-label={label}
        className="flex shrink-0 gap-px overflow-auto border-border p-2 max-md:border-b md:w-60 md:flex-col md:border-r"
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === activeId ? "true" : undefined}
            onClick={() => onSelect(item.id)}
            className={cn(
              "flex h-9 shrink-0 items-center gap-2.5 rounded-md px-2.5 text-left font-medium",
              item.id === activeId ? "bg-brand-soft text-brand-ink" : "hover:bg-surface-2",
            )}
          >
            {item.icon}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.count !== undefined && (
              <span className="text-xs font-normal text-muted-foreground">{item.count}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
