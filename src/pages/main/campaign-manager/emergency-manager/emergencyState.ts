import type { Tone } from "@/components/ui/status-tag";
import type { EmergencyBroadcastDto } from "@/dto";
import dayjs from "dayjs";

export type EmergencyState = "playing" | "waiting" | "expired" | "off";

export const emergencyStates: Record<EmergencyState, { name: string; tone: Tone }> = {
  playing: { name: "Đang phát", tone: "bad" },
  waiting: { name: "Chờ phát", tone: "warn" },
  expired: { name: "Hết hạn", tone: "off" },
  off: { name: "Đã tắt", tone: "off" },
};

export const emergencyState = (item: EmergencyBroadcastDto, now: number): EmergencyState => {
  if (!item.isActive || item.isDeleted) return "off";
  if (dayjs(item.expiresAt).valueOf() <= now) return "expired";
  return dayjs(item.startsAt).valueOf() > now ? "waiting" : "playing";
};

/** "26/12 09:30 đến 11:30", hoặc đủ hai ngày khi kéo qua ngày khác */
export const periodText = (startsAt: string, expiresAt: string) => {
  const [start, end] = [dayjs(startsAt), dayjs(expiresAt)];
  const endText = end.format(end.isSame(start, "day") ? "HH:mm" : "DD/MM HH:mm");
  return `${start.format("DD/MM HH:mm")} đến ${endText}`;
};
