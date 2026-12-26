import { cn } from "@/lib/utils";
import { Circle, CircleCheck, CircleDot } from "lucide-react";
import type { PlaylistDto } from "@/dto";

/** Danh sách phát đang ở bước nào từ lúc tạo tới lúc lên lịch */
export default function PlaylistSteps({
  playlist,
  itemCount,
  targetCount,
}: {
  playlist: PlaylistDto;
  itemCount: number;
  targetCount: number;
}) {
  const status = playlist.approvalStatus;
  const approved = status === "APPROVED";
  const steps = [
    { label: "Tạo và ghép media", done: itemCount > 0 },
    { label: "Gửi duyệt", done: approved || status === "PENDING_APPROVAL" },
    { label: "Duyệt nội dung", done: approved },
    { label: "Đặt lịch phát", done: approved && targetCount > 0 },
  ];
  const current = steps.findIndex((s) => !s.done);

  return (
    <section>
      <h3 className="mb-3 font-semibold">Các bước</h3>
      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li
            key={s.label}
            aria-current={i === current ? "step" : undefined}
            className={cn(
              "flex items-center gap-2",
              i === current ? "font-semibold" : s.done ? "text-ink-2" : "text-muted-foreground",
            )}
          >
            {s.done ? (
              <CircleCheck className="size-4 text-dot-ok" />
            ) : i === current ? (
              <CircleDot className="size-4 text-dot-warn" />
            ) : (
              <Circle className="size-4 text-dot-off" />
            )}
            {s.label}
          </li>
        ))}
      </ol>
    </section>
  );
}
