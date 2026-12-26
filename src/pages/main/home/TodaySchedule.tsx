import { DayTrack } from "@/components/schedule/DayTrack";
import { toScheduleRows } from "@/components/schedule/scheduleRows";
import { Skeleton } from "@/components/ui/skeleton";
import { useAllPlaylistTargets } from "@/hooks/overview";
import { useNow } from "@/hooks/useNow";
import dayjs from "dayjs";

const MAX_ROWS = 6;

export default function TodaySchedule() {
  const { data, isLoading } = useAllPlaylistTargets();
  const now = dayjs(useNow());
  const rows = toScheduleRows(data, now, now);

  if (isLoading) return <Skeleton className="h-32" />;
  if (!rows.length) {
    return <p className="text-muted-foreground">Hôm nay chưa có lịch phát nào.</p>;
  }

  return (
    <div className="flex flex-col gap-1.5">
      {rows.slice(0, MAX_ROWS).map((r) => (
        <div key={r.key} className="grid grid-cols-[minmax(0,30%)_1fr] items-center gap-3">
          <span className="truncate">{r.name}</span>
          <DayTrack size="sm" blocks={r.blocks} />
        </div>
      ))}
      <div className="grid grid-cols-[minmax(0,30%)_1fr] gap-3 text-xs text-muted-foreground tabular-nums">
        <span>{rows.length > MAX_ROWS && `và ${rows.length - MAX_ROWS} nơi phát khác`}</span>
        <span className="flex justify-between">
          {["00", "06", "12", "18", "24"].map((h) => (
            <span key={h}>{h}</span>
          ))}
        </span>
      </div>
    </div>
  );
}
