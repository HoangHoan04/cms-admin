import { cn } from "@/lib/utils";

const COLORS = ["#3E5C76", "#7A4B6A", "#2F6B5E", "#8A5A2B", "#4B4F9E", "#6B5B3E"];

const hash = (text: string) => [...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

/** Hai chữ cái đầu của hai từ cuối, đúng thứ tự tên người Việt */
export const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
};

export function PersonAvatar({ name, className }: { name?: string | null; className?: string }) {
  const label = name || "?";
  return (
    <span
      aria-hidden
      style={{ backgroundColor: COLORS[hash(label) % COLORS.length] }}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white select-none",
        className,
      )}
    >
      {initialsOf(label)}
    </span>
  );
}

/** Tên người kèm ảnh đại diện chữ cái, dùng trong ô của bảng */
export function PersonCell({ name, sub }: { name?: string | null; sub?: string | null }) {
  if (!name) return <span className="text-muted-foreground">Không rõ</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <PersonAvatar name={name} className={sub ? "size-7 text-[11px]" : "size-5 text-[9px]"} />
      <span className="flex min-w-0 flex-col">
        <span className={cn("truncate", sub && "font-medium text-foreground")}>{name}</span>
        {sub && <span className="truncate text-xs text-muted-foreground">{sub}</span>}
      </span>
    </span>
  );
}
