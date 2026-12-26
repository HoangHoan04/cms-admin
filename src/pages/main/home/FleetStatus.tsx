import { ROUTES } from "@/common/constants";
import { formatTime } from "@/common/helpers";
import { Skeleton } from "@/components/ui/skeleton";
import { toneDot } from "@/components/ui/status-tag";
import { DEVICE_STATUSES } from "@/config/status";
import { useAllDevices } from "@/hooks/overview";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

const listPath = ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.path;

/** Số màn hình đang trực tuyến và tỉ lệ từng trạng thái */
export default function FleetStatus() {
  const { data, isLoading, dataUpdatedAt } = useAllDevices();
  const counts = DEVICE_STATUSES.map((s) => ({
    ...s,
    count: data.filter((d) => d.status === s.code).length,
  }));
  const online = counts[0].count;

  return (
    <section className="flex shrink-0 flex-col gap-3 border-b border-border p-5">
      {isLoading ? (
        <Skeleton className="h-7 w-80" />
      ) : (
        <h2 className="flex flex-wrap items-baseline gap-x-2.5 text-xl font-semibold">
          {data.length
            ? `${online} trên ${data.length} màn hình đang trực tuyến`
            : "Chưa có màn hình nào"}
          <span className="text-xs font-normal text-muted-foreground">
            Cập nhật lúc {formatTime(new Date(dataUpdatedAt))}
          </span>
        </h2>
      )}
      <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-[3px] bg-muted">
        {counts
          .filter((s) => s.count)
          .map((s) => (
            <span key={s.code} style={{ flexGrow: s.count }} className={toneDot[s.tone]} />
          ))}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1.5">
        {counts.map((s) => (
          <Link
            key={s.code}
            to={`${listPath}?status=${s.code}`}
            className="group flex items-center gap-2"
          >
            <span className={cn("size-1.5 rounded-full", toneDot[s.tone])} />
            <span className="text-base font-semibold tabular-nums">{s.count}</span>
            <span className="text-ink-2 group-hover:underline">{s.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
