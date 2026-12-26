import type { PlaylistTargetType } from "@/common/enums";
import { formatTime, isTargetOnDate, slotRanges, targetName } from "@/common/helpers";
import type { PlaylistTargetDto } from "@/dto";
import type { Dayjs } from "dayjs";
import type { DayBlock } from "./DayTrack";
import { targetTypes } from "./targetTypes";

export interface ScheduleRow {
  key: string;
  type: PlaylistTargetType;
  refId?: string;
  name: string;
  blocks: DayBlock[];
}

export const slotText = (slot?: { startTime: string; endTime: string } | null) =>
  slot ? `${formatTime(slot.startTime)} đến ${formatTime(slot.endTime)}` : "Cả ngày";

const typeOrder = Object.keys(targetTypes);

/** Gom lịch của một ngày theo nơi phát, mỗi nơi phát là một hàng */
export const toScheduleRows = (
  targets: PlaylistTargetDto[],
  date: Dayjs,
  now: Dayjs,
  onClick?: (target: PlaylistTargetDto) => void,
): ScheduleRow[] => {
  const rows = new Map<string, ScheduleRow>();
  const isToday = date.isSame(now, "day");
  const hour = now.hour() + now.minute() / 60;

  [...targets]
    .filter((t) => isTargetOnDate(t, date))
    .sort((a, b) => a.priority - b.priority)
    .forEach((t) => {
      const refId = t.deviceId || t.branchId || t.deviceGroupId || undefined;
      const key = `${t.targetType}-${refId ?? ""}`;
      const row = rows.get(key) ?? {
        key,
        type: t.targetType,
        refId,
        name: targetName(t),
        blocks: [],
      };
      const label = t.playlist?.name ?? t.eventName ?? "Danh sách phát";
      slotRanges(t.timeSlot).forEach(([start, end]) => {
        const isNow = isToday && hour >= start && hour < end;
        row.blocks.push({
          key: `${t.id}-${start}`,
          label,
          title: `${label}\n${slotText(t.timeSlot)}, ưu tiên ${t.priority}${t.eventName ? `\n${t.eventName}` : ""}`,
          start,
          end,
          tone: end - start === 24 ? "allDay" : isNow ? "now" : "later",
          onClick: onClick && (() => onClick(t)),
        });
      });
      rows.set(key, row);
    });

  return [...rows.values()].sort(
    (a, b) =>
      typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type) || a.name.localeCompare(b.name, "vi"),
  );
};
