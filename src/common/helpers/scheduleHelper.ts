import type { PlaylistTargetDto } from "@/dto";
import dayjs, { type Dayjs } from "dayjs";
import { enumData } from "../enums";

type Target = Pick<
  PlaylistTargetDto,
  | "isActive"
  | "startDate"
  | "endDate"
  | "recurrenceType"
  | "recurrenceInterval"
  | "recurrenceDaysOfWeek"
  | "recurrenceEndDate"
  | "timeSlot"
>;

const WEEK_DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** Lịch có áp dụng trong ngày này không. Cùng quy tắc với máy chủ khi chọn nội dung phát. */
export const isTargetOnDate = (target: Target, date: Dayjs): boolean => {
  if (!target.isActive) return false;
  if (date.isBefore(target.startDate, "day") || date.isAfter(target.endDate, "day")) return false;
  if (target.recurrenceEndDate && date.isAfter(target.recurrenceEndDate, "day")) return false;

  if (target.recurrenceType === "WEEKLY") {
    const days = target.recurrenceDaysOfWeek?.split(",").map((d) => d.trim()) ?? [];
    return !days.length || days.includes(WEEK_DAYS[date.day()]);
  }
  if (target.recurrenceType === "MONTHLY") {
    const start = dayjs(target.startDate);
    const months = date.endOf("day").diff(start, "month");
    return months % (target.recurrenceInterval || 1) === 0 && date.date() === start.date();
  }
  return true;
};

const toHours = (time: string) => {
  const [h, m] = (
    /^\d/.test(time) && time.includes(":") && !time.includes("T")
      ? time
      : dayjs(time).format("HH:mm")
  ).split(":");
  return Number(h) + Number(m) / 60;
};

/** Khoảng giờ trong ngày, tính bằng giờ. Khung qua nửa đêm được tách làm hai đoạn. */
export const slotRanges = (
  slot?: { startTime: string; endTime: string } | null,
): [number, number][] => {
  if (!slot) return [[0, 24]];
  const start = toHours(slot.startTime);
  const end = toHours(slot.endTime) || 24;
  if (start < end) return [[start, end]];
  return [
    [0, end],
    [start, 24],
  ];
};

const hourOf = (date: Dayjs) => date.hour() + date.minute() / 60;

export type TargetState = "playing" | "today" | "upcoming" | "ended" | "off";

/** Trạng thái của lịch tại thời điểm `now` */
export const targetState = (target: Target, now: Dayjs): TargetState => {
  if (!target.isActive) return "off";
  if (now.isAfter(target.endDate, "day")) return "ended";
  if (now.isBefore(target.startDate, "day")) return "upcoming";
  if (!isTargetOnDate(target, now)) return "upcoming";
  const hour = hourOf(now);
  return slotRanges(target.timeSlot).some(([a, b]) => hour >= a && hour < b) ? "playing" : "today";
};

/** Tên nơi phát của một lịch */
export const targetName = (
  target: Pick<PlaylistTargetDto, "targetType" | "device" | "branch" | "deviceGroup">,
): string =>
  target.device?.name ??
  target.branch?.name ??
  target.deviceGroup?.name ??
  (target.targetType === "ALL" ? "Tất cả màn hình" : "Không rõ");

/** Mô tả ngắn cách lặp, ví dụ "T2, T3, T4" hoặc "Mỗi ngày" */
export const recurrenceText = (
  target: Pick<Target, "recurrenceType" | "recurrenceDaysOfWeek" | "recurrenceInterval">,
): string => {
  if (target.recurrenceType === "WEEKLY" && target.recurrenceDaysOfWeek) {
    return target.recurrenceDaysOfWeek.split(",").join(", ");
  }
  const type = target.recurrenceType as keyof typeof enumData.RECURRENCE_TYPE | undefined;
  if (!type || ["NONE", "DAILY", "ALWAYS"].includes(type)) return "Mỗi ngày";
  return enumData.RECURRENCE_TYPE[type]?.name ?? type;
};
