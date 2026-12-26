import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tone } from "@/components/ui/status-tag";
import { useAttention } from "@/hooks/attention";
import { cn } from "@/lib/utils";
import { CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";

const iconTone: Record<Tone, string> = {
  bad: "text-bad",
  warn: "text-dot-warn",
  ok: "text-ok",
  brand: "text-brand-ink",
  off: "text-muted-foreground",
};

export default function AttentionList() {
  const { items, isLoading } = useAttention();

  if (isLoading) return <Skeleton className="h-40" />;
  if (!items.length) {
    return (
      <p className="flex items-center gap-2.5 text-muted-foreground">
        <CircleCheck className="size-4 text-ok" />
        Không có việc nào đang chờ.
      </p>
    );
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-3 border-b border-border py-2.5">
          <item.icon className={cn("size-4 shrink-0", iconTone[item.tone])} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.title}</p>
            {item.detail && (
              <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
            )}
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to={item.path} aria-label={`${item.action}: ${item.title}`}>
              {item.action}
            </Link>
          </Button>
        </li>
      ))}
    </ul>
  );
}
