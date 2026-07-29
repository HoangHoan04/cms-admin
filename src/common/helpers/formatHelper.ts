import dayjs from "dayjs";
import { enumData } from "../enums";

export const formatFileSize = (bytes?: number) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

export const formatDuration = (seconds?: number) => {
  if (!seconds && seconds !== 0) return "-";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m <= 0) return `${s}s`;
  return `${m}p ${s.toString().padStart(2, "0")}s`;
};

export const formatDateTime = (
  dateInput: string | Date | null | undefined,
  format: string = "HH:mm DD/MM/YYYY",
): string => {
  let dateObj: dayjs.Dayjs;
  if (typeof dateInput === "string") {
    dateObj = dayjs(dateInput);
  } else {
    dateObj = dayjs(dateInput);
  }
  return dateObj.format(format);
};

export const formatDate = (
  dateInput: string | Date | null | undefined,
  format: string = "DD/MM/YYYY",
): string => {
  if (!dateInput) return "---";

  const dateObj = dayjs(dateInput);
  if (!dateObj.isValid()) return "Ngày không hợp lệ";

  return dateObj.format(format);
};

export const formatToSeconds = (timeStr: string) => {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  if (parts.length === 2) return `${timeStr}:00`;
  if (parts.length === 3) return timeStr;
  return timeStr;
};

export function buildDateIso(date: string, endOfDay = false) {
  const d = dayjs(date);
  return endOfDay ? d.endOf("day").toISOString() : d.startOf("day").toISOString();
}

export const formatTime = (
  time: string | Date | null | undefined,
  formatString: string = "HH:mm",
): string => {
  if (!time) return "—";
  if (typeof time === "string" && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/.test(time)) {
    return time.substring(0, 5);
  }
  const parsed = dayjs(time);
  if (!parsed.isValid()) return "—";
  return parsed.format(formatString);
};

export const buildTimeIso = (time: string, date = dayjs().format("YYYY-MM-DD")) => {
  if (!time) return "";
  return dayjs(`${date}T${time}`).toISOString();
};

export const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Vừa xong";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
};

export const parseDateVN = (dateStr: string) => {
  if (dateStr.length !== 10) return;
  const [day, month, year] = dateStr.split("/");
  return new Date(+year, +month - 1, +day);
};

export const findDuplicates = (arr: any[], key: string): string[] => {
  const seen: { [key: string]: boolean } = {};
  const duplicates: string[] = [];
  let array = [];
  array = arr;
  for (const prop of array) {
    if (seen[prop[key]]) {
      if (!duplicates.includes(prop[key])) {
        duplicates.push(prop[key]);
      }
    } else {
      seen[prop[key]] = true;
    }
  }
  return duplicates;
};

export const convertObjToArray = (obj: any) => {
  const arr = [];
  for (const key in obj) {
    const value = obj[key];
    arr.push(value);
  }
  return arr;
};

export const normalizePhoneNumber = (phone: string): string => {
  if (phone.startsWith("0")) {
    return "84" + phone.slice(1);
  }
  if (phone.startsWith("84")) {
    return phone;
  }
  if (phone.startsWith("+84")) {
    return phone;
  }
  return "84" + phone;
};

export const normalizePhoneNumberPrefix0 = (phone: string): string => {
  if (phone.startsWith("+84")) {
    return "0" + phone.slice(3);
  } else {
    return phone;
  }
};

export const formatNumber = (number: number): string => {
  return number < 10 ? `0${number}` : `${number}`;
};

export const newDateTZ = () => {
  const d = new Date();
  const offset = 7;
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  const nd = new Date(utc + 3600000 * offset);
  return nd;
};

export const convertUTC7ToUTC = (date: Date): Date => {
  const UTC_OFFSET_MS = 7 * 60 * 60 * 1000;
  return new Date(date.getTime() - UTC_OFFSET_MS);
};

export const selectDistinct = (arr: any[], field: string) => {
  if (!arr?.length) return [];
  const set = new Set<string>();
  for (const item of arr) if (item[field]) set.add(item[field]);
  return [...set];
};

export const getFirstDay = (date: Date): Date => {
  return new Date(new Date(date).setHours(0, 0, 0, 0));
};

export const getLastDay = (date: Date): Date => {
  return new Date(new Date(date).setHours(23, 59, 59, 999));
};

export const getLastDayOfMonth = (date: Date) => {
  date = new Date(date);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const lastDay = new Date(year, month, 0, 23, 59, 59, 99);
  return lastDay;
};

export const groupBy = <T>(items: T[], keyGetter: (item: T) => string): Record<string, T> => {
  return items.reduce(
    (acc, item) => {
      const key = keyGetter(item);
      acc[key] = item;
      return acc;
    },
    {} as Record<string, T>,
  );
};

export const formatMoneyVND = (money: string | number) => {
  if (!!money || money === 0) {
    if (money && money.toString().length > 0) {
      const moneyNumber = typeof money === "string" ? parseFloat(money) : money;
      return Math.round(moneyNumber).toLocaleString("vi-VN") + " VNĐ";
    } else {
      return money + " VNĐ";
    }
  } else {
    return "0 VNĐ";
  }
};

export function getActiveDays(startDate: string, endDate: string): Set<string> {
  if (!startDate || !endDate) return new Set(enumData.DAYS_OF_WEEK.map((d) => d.key));
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (!start.isValid() || !end.isValid()) return new Set(enumData.DAYS_OF_WEEK.map((d) => d.key));

  const startIdx = start.day() === 0 ? 6 : start.day() - 1;
  const endIdx = end.day() === 0 ? 6 : end.day() - 1;

  const active = new Set<string>();
  if (startIdx <= endIdx) {
    for (let i = startIdx; i <= endIdx; i++) active.add(enumData.DAYS_OF_WEEK.map((d) => d.key)[i]);
  } else {
    for (let i = startIdx; i < enumData.DAYS_OF_WEEK.map((d) => d.key).length; i++)
      active.add(enumData.DAYS_OF_WEEK.map((d) => d.key)[i]);
    for (let i = 0; i <= endIdx; i++) active.add(enumData.DAYS_OF_WEEK.map((d) => d.key)[i]);
  }
  return active;
}

export const getDayLabel = (day: string): string => {
  const map: Record<string, string> = {
    T2: "Thứ 2",
    T3: "Thứ 3",
    T4: "Thứ 4",
    T5: "Thứ 5",
    T6: "Thứ 6",
    T7: "Thứ 7",
    CN: "Chủ nhật",
  };
  return map[day];
};
