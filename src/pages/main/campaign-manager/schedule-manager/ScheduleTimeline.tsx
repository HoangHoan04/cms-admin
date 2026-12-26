import { EmptyState } from "@/components/common/EmptyState";
import { toOptions } from "@/components/common/OptionList";
import { FilterChip } from "@/components/layout/FilterCustom";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import { DayTrack } from "@/components/schedule/DayTrack";
import { type ScheduleRow, toScheduleRows } from "@/components/schedule/scheduleRows";
import { targetTypes } from "@/components/schedule/targetTypes";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import { useAllDevices, useAllPlaylistTargets, useTargetDeviceCount } from "@/hooks/overview";
import { useNow } from "@/hooks/useNow";
import dayjs from "dayjs";
import { CalendarX2, ChevronLeft, ChevronRight, ServerCrash } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21];

const dateTitle = (date: dayjs.Dayjs) => {
  const text = date.toDate().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Lịch của một ngày, mỗi nơi phát là một hàng */
export default function ScheduleTimeline({ viewSwitch }: { viewSwitch: ReactNode }) {
  const navigate = useNavigate();
  const now = dayjs(useNow());
  // null là luôn theo ngày hôm nay, kể cả khi trang được mở qua đêm
  const [picked, setPicked] = useState<dayjs.Dayjs | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [branchId, setBranchId] = useState<string>();
  const [groupId, setGroupId] = useState<string>();

  const { data: targets, isLoading, error, refetch } = useAllPlaylistTargets();
  const { data: devices } = useAllDevices();
  const { data: branches } = useSelectBoxBranch();
  const { data: groups } = useSelectBoxDeviceGroup();
  const countDevices = useTargetDeviceCount();

  const date = picked ?? now;
  const isToday = date.isSame(now, "day");
  const go = (next: dayjs.Dayjs) => setPicked(next.isSame(now, "day") ? null : next);

  /** Khi lọc chi nhánh hay nhóm, giữ cả lịch của các màn hình nằm trong đó */
  const matchesFilter = (row: ScheduleRow) => {
    if (row.type === "ALL") return true;
    const device = row.type === "DEVICE" ? devices.find((d) => d.id === row.refId) : undefined;
    const inBranch =
      !branchId ||
      device?.branchId === branchId ||
      (row.type === "BRANCH" && row.refId === branchId);
    const inGroup =
      !groupId ||
      device?.groupId === groupId ||
      (row.type === "DEVICE_GROUP" && row.refId === groupId);
    return inBranch && inGroup;
  };
  const rows = toScheduleRows(targets, date, now, (t) =>
    navigate(playlistPaths.schedule(t.playlistId)),
  ).filter(matchesFilter);

  const subtitle = (row: ScheduleRow) => {
    if (row.type !== "DEVICE") return `${countDevices(row.type, row.refId)} màn hình`;
    return (devices.find((d) => d.id === row.refId)?.branch?.name as string) ?? "Màn hình";
  };

  return (
    <>
      <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border px-5 py-2">
        <Button variant="outline" size="sm" disabled={isToday} onClick={() => setPicked(null)}>
          Hôm nay
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Ngày trước"
          onClick={() => go(date.subtract(1, "day"))}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Ngày sau"
          onClick={() => go(date.add(1, "day"))}
        >
          <ChevronRight />
        </Button>
        <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="font-semibold">
              {dateTitle(date)}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date.toDate()}
              defaultMonth={date.toDate()}
              onSelect={(d) => {
                if (d) go(dayjs(d));
                setPickerOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <FilterChip
            field={{
              key: "branch",
              label: "Chi nhánh",
              type: "select",
              options: toOptions(branches),
            }}
            value={branchId}
            onChange={(v) => setBranchId(v as string | undefined)}
          />
          <FilterChip
            field={{
              key: "group",
              label: "Nhóm thiết bị",
              type: "select",
              options: toOptions(groups),
            }}
            value={groupId}
            onChange={(v) => setGroupId(v as string | undefined)}
          />
          {viewSwitch}
        </div>
      </div>

      {isLoading ? (
        <Spinner className="m-auto size-5 text-muted-foreground" />
      ) : error ? (
        <EmptyState icon={ServerCrash} title="Không tải được lịch phát">
          <Button onClick={() => void refetch()}>Thử lại</Button>
        </EmptyState>
      ) : rows.length ? (
        <div className="min-h-0 flex-1 overflow-auto">
          <div className="relative min-w-[860px]">
            <div className="sticky top-0 z-20 grid h-[34px] grid-cols-[210px_1fr] items-center bg-surface-2 pr-5 pl-5 text-xs text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]">
              <span className="font-medium">Phát tới</span>
              <span className="relative h-full tabular-nums">
                {HOURS.map((h) => (
                  <span
                    key={h}
                    style={{ left: `${(h / 24) * 100}%` }}
                    className="absolute top-1/2 -translate-y-1/2"
                  >
                    {String(h).padStart(2, "0")}:00
                  </span>
                ))}
                {isToday && (
                  <span
                    style={{ left: `${((now.hour() + now.minute() / 60) / 24) * 100}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-dot-bad px-1.5 py-0.5 font-semibold text-white"
                  >
                    {now.format("HH:mm")}
                  </span>
                )}
              </span>
            </div>
            {rows.map((row) => {
              const { icon: Icon } = targetTypes[row.type];
              return (
                <div
                  key={row.key}
                  className="grid min-h-[52px] grid-cols-[210px_1fr] items-center border-b border-border px-5 py-2"
                >
                  <span className="flex min-w-0 items-center gap-2.5 pr-4">
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">{row.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {subtitle(row)}
                      </span>
                    </span>
                  </span>
                  <DayTrack blocks={row.blocks} />
                </div>
              );
            })}
            {isToday && (
              <div className="pointer-events-none absolute inset-y-0 top-[34px] right-5 left-[230px] z-10">
                <span
                  style={{ left: `${((now.hour() + now.minute() / 60) / 24) * 100}%` }}
                  className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-dot-bad"
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CalendarX2}
          title="Ngày này chưa có lịch phát"
          description={
            branchId || groupId
              ? "Thử bỏ bớt bộ lọc để xem các nơi phát khác."
              : "Đặt lịch cho danh sách phát đã duyệt để chiếu lên màn hình."
          }
        />
      )}
      <p className="shrink-0 border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
        Khi trùng giờ, lịch có số ưu tiên nhỏ hơn được phát trước.
      </p>
    </>
  );
}
