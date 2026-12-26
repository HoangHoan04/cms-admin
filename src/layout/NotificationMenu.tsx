import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Tone } from "@/components/ui/status-tag";
import type { AttentionItem } from "@/hooks/attention";
import { cn } from "@/lib/utils";
import { Bell } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import RailButton from "./RailButton";

export const toneText: Record<Tone, string> = {
  ok: "text-ok",
  warn: "text-warn",
  bad: "text-bad",
  brand: "text-brand-ink",
  off: "text-muted-foreground",
};

export default function NotificationMenu({ items }: { items: AttentionItem[] }) {
  const [open, setOpen] = useState(false);
  const urgent = items.some((i) => i.tone === "bad");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <RailButton aria-label={items.length ? `${items.length} việc cần xử lý` : "Thông báo"}>
          <Bell />
          {items.length > 0 && (
            <span
              className={cn(
                "absolute top-1.5 right-1.5 size-2 rounded-full ring-2 ring-app",
                urgent ? "bg-dot-bad" : "bg-dot-warn",
              )}
            />
          )}
        </RailButton>
      </PopoverTrigger>
      <PopoverContent side="right" align="end" sideOffset={8} className="w-80 gap-0 p-0">
        <h2 className="border-b border-border px-4 py-3 font-semibold">Cần xử lý</h2>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-muted-foreground">
            Không có việc nào cần xử lý. Mọi màn hình đang chạy ổn.
          </p>
        ) : (
          <ul className="max-h-96 overflow-y-auto p-1">
            {items.map(({ key, icon: Icon, tone, title, detail, path }) => (
              <li key={key}>
                <Link
                  to={path}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 rounded-md px-3 py-2 hover:bg-muted"
                >
                  <Icon className={cn("mt-0.5 size-4 shrink-0", toneText[tone])} />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">{title}</span>
                    {detail && (
                      <span className="line-clamp-2 text-xs text-muted-foreground">{detail}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
