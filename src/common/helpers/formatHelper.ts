import dayjs from "dayjs";
import { enumData } from "../enums";

/**
 * Format kích thước file sang dạng dễ đọc (B/KB/MB/GB).
 * @param bytes - Số byte (optional).
 * @returns Chuỗi dung lượng đã format, VD "1.5 MB". Trả "0 B" nếu bytes falsy.
 */
export const formatFileSize = (bytes?: number) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} ${units[unitIndex]}`;
};

/** Thời lượng dạng đồng hồ, ví dụ "01:35" hoặc "1:02:05" */
export const formatClock = (seconds: number) => {
  const total = Math.floor(seconds);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
};

/**
 * Format thời lượng kiểu tiếng Việt (phút/giây).
 * @param seconds - Số giây (optional).
 * @returns Chuỗi VD "1p 05s" hoặc "45s". Trả "-" nếu seconds là undefined/null/NaN (0 vẫn tính bình thường).
 */
export const formatDurationVi = (seconds?: number) => {
  if (!seconds && seconds !== 0) return "-";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m <= 0) return `${s}s`;
  return `${m}p ${s.toString().padStart(2, "0")}s`;
};

/**
 * Format thời lượng kiểu tiếng Anh, có xử lý giờ.
 * @param seconds - Số giây (bắt buộc).
 * @returns Chuỗi VD "1h 5m", "2m 30s", "45s". Không có fallback cho input rỗng/NaN.
 */
export function formatDurationLong(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

/**
 * Format tổng thời lượng dạng "Xh Ym" (bỏ qua giây).
 * @param seconds - Số giây (bắt buộc).
 * @returns Chuỗi VD "1h 5m". Nếu giờ = 0 thì chỉ trả "Ym".
 */
export function formatTotalDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

/** Tổng thời lượng bằng chữ, ví dụ "54 giờ 12 phút" hoặc "35 giây" */
export const formatDurationText = (seconds: number) => {
  const total = Math.round(seconds);
  if (total < 60) return `${total} giây`;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return [hours && `${hours.toLocaleString("vi-VN")} giờ`, minutes && `${minutes} phút`]
    .filter(Boolean)
    .join(" ");
};

/**
 * Format ngày giờ theo định dạng tùy chọn (dùng dayjs).
 * @param dateInput - Chuỗi/Date/null/undefined đầu vào.
 * @param format - Chuỗi định dạng dayjs, mặc định "HH:mm DD/MM/YYYY".
 * @returns Chuỗi ngày giờ đã format. KHÔNG validate — nếu dateInput không hợp lệ sẽ trả "Invalid Date".
 */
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

/**
 * Format ngày theo định dạng tùy chọn, có validate.
 * @param dateInput - Chuỗi/Date/null/undefined đầu vào.
 * @param format - Chuỗi định dạng dayjs, mặc định "DD/MM/YYYY".
 * @returns Chuỗi ngày đã format. Trả "---" nếu dateInput falsy, trả "Ngày không hợp lệ" nếu parse lỗi.
 */
export const formatDate = (
  dateInput: string | Date | null | undefined,
  format: string = "DD/MM/YYYY",
): string => {
  if (!dateInput) return "---";

  const dateObj = dayjs(dateInput);
  if (!dateObj.isValid()) return "Ngày không hợp lệ";

  return dateObj.format(format);
};

/**
 * Chuẩn hóa chuỗi giờ về dạng đầy đủ HH:mm:ss.
 * @param timeStr - Chuỗi giờ dạng "HH:mm" hoặc "HH:mm:ss".
 * @returns Chuỗi giờ đã chuẩn hóa (thêm ":00" nếu thiếu giây). Trả "" nếu input rỗng.
 */
export const formatToSeconds = (timeStr: string) => {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  if (parts.length === 2) return `${timeStr}:00`;
  if (parts.length === 3) return timeStr;
  return timeStr;
};

/**
 * Tạo chuỗi ISO cho đầu ngày hoặc cuối ngày của một ngày cho trước.
 * @param date - Chuỗi ngày đầu vào.
 * @param endOfDay - True để lấy cuối ngày (23:59:59.999), mặc định false (đầu ngày 00:00:00).
 * @returns Chuỗi ISO string.
 */
export function buildDateIso(date: string, endOfDay = false) {
  const d = dayjs(date);
  return endOfDay ? d.endOf("day").toISOString() : d.startOf("day").toISOString();
}

/**
 * Format giờ, ưu tiên cắt chuỗi nếu đã đúng định dạng HH:mm(:ss).
 * @param time - Chuỗi/Date/null/undefined đầu vào.
 * @param formatString - Định dạng dayjs dùng khi time không phải chuỗi giờ chuẩn, mặc định "HH:mm".
 * @returns Chuỗi giờ đã format. Trả "—" nếu time falsy hoặc không parse được.
 */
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

/**
 * Ghép ngày + giờ thành chuỗi ISO.
 * @param time - Chuỗi giờ (VD "14:30").
 * @param date - Chuỗi ngày dạng "YYYY-MM-DD", mặc định là ngày hôm nay.
 * @returns Chuỗi ISO string. Trả "" nếu time rỗng.
 */
export const buildTimeIso = (time: string, date = dayjs().format("YYYY-MM-DD")) => {
  if (!time) return "";
  return dayjs(`${date}T${time}`).toISOString();
};

/**
 * Format thời gian tương đối kiểu tiếng Việt (VD "5 phút trước").
 * @param dateInput - Chuỗi hoặc Date đầu vào, có thể trống.
 * @returns Chuỗi mô tả: "Vừa xong" (<5s), "X giây trước", "X phút trước" (<60p), "X giờ trước" (<24h), hoặc "X ngày trước".
 */
export const formatTimeAgo = (dateInput: string | Date | null | undefined) => {
  if (!dateInput) return "Chưa có";
  const date = new Date(dateInput);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 5) return "Vừa xong";
  if (seconds < 60) return `${seconds} giây trước`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
};

/**
 * Parse chuỗi ngày định dạng Việt Nam (dd/mm/yyyy) thành Date.
 * @param dateStr - Chuỗi ngày, phải đúng 10 ký tự dạng "dd/mm/yyyy".
 * @returns Date object, hoặc undefined nếu độ dài chuỗi khác 10.
 */
export const parseDateVN = (dateStr: string) => {
  if (dateStr.length !== 10) return;
  const [day, month, year] = dateStr.split("/");
  return new Date(+year, +month - 1, +day);
};

/**
 * Tìm các giá trị bị trùng lặp trong mảng object theo một key.
 * @param arr - Mảng object cần kiểm tra.
 * @param key - Tên field dùng để so sánh trùng lặp.
 * @returns Mảng các giá trị bị trùng (không lặp lại giá trị).
 */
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

/**
 * Chuyển object thành mảng các value.
 * @param obj - Object đầu vào.
 * @returns Mảng chứa các value của object.
 */
export const convertObjToArray = (obj: any) => {
  const arr = [];
  for (const key in obj) {
    const value = obj[key];
    arr.push(value);
  }
  return arr;
};

/**
 * Chuẩn hóa số điện thoại về dạng có mã quốc gia 84 (không dấu +).
 * @param phone - Số điện thoại đầu vào (có thể bắt đầu bằng 0, 84, hoặc +84).
 * @returns Chuỗi số điện thoại dạng "84xxxxxxxxx".
 */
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

/**
 * Chuẩn hóa số điện thoại từ dạng +84 về dạng bắt đầu bằng 0.
 * @param phone - Số điện thoại đầu vào.
 * @returns Chuỗi số điện thoại dạng "0xxxxxxxxx" nếu input bắt đầu bằng "+84", ngược lại giữ nguyên.
 */
export const normalizePhoneNumberPrefix0 = (phone: string): string => {
  if (phone.startsWith("+84")) {
    return "0" + phone.slice(3);
  } else {
    return phone;
  }
};

/**
 * Format số có 1 chữ số thành 2 chữ số (thêm số 0 phía trước).
 * @param number - Số cần format.
 * @returns Chuỗi số dạng "0X" nếu number < 10, ngược lại giữ nguyên dạng chuỗi.
 */
export const formatNumber = (number: number): string => {
  return number < 10 ? `0${number}` : `${number}`;
};

/**
 * Lấy thời gian hiện tại theo múi giờ UTC+7.
 * @returns Date object đại diện thời gian hiện tại ở UTC+7.
 */
export const newDateTZ = () => {
  const d = new Date();
  const offset = 7;
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  const nd = new Date(utc + 3600000 * offset);
  return nd;
};

/**
 * Chuyển đổi thời gian từ UTC+7 sang UTC.
 * @param date - Date object đang ở giờ UTC+7.
 * @returns Date object ở giờ UTC.
 */
export const convertUTC7ToUTC = (date: Date): Date => {
  const UTC_OFFSET_MS = 7 * 60 * 60 * 1000;
  return new Date(date.getTime() - UTC_OFFSET_MS);
};

/**
 * Lấy danh sách giá trị duy nhất (distinct) của một field trong mảng object.
 * @param arr - Mảng object đầu vào.
 * @param field - Tên field cần lấy giá trị distinct.
 * @returns Mảng các giá trị duy nhất (bỏ qua giá trị falsy). Trả [] nếu arr rỗng/null.
 */
export const selectDistinct = (arr: any[], field: string) => {
  if (!arr?.length) return [];
  const set = new Set<string>();
  for (const item of arr) if (item[field]) set.add(item[field]);
  return [...set];
};

/**
 * Lấy thời điểm đầu ngày (00:00:00.000) của một Date.
 * @param date - Date đầu vào.
 * @returns Date object tại đầu ngày.
 */
export const getFirstDay = (date: Date): Date => {
  return new Date(new Date(date).setHours(0, 0, 0, 0));
};

/**
 * Lấy thời điểm cuối ngày (23:59:59.999) của một Date.
 * @param date - Date đầu vào.
 * @returns Date object tại cuối ngày.
 */
export const getLastDay = (date: Date): Date => {
  return new Date(new Date(date).setHours(23, 59, 59, 999));
};

/**
 * Lấy ngày cuối cùng của tháng chứa Date đầu vào.
 * @param date - Date đầu vào.
 * @returns Date object là ngày cuối cùng của tháng đó.
 */
export const getLastDayOfMonth = (date: Date) => {
  date = new Date(date);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const lastDay = new Date(year, month, 0, 23, 59, 59, 99);
  return lastDay;
};

/**
 * Nhóm các phần tử của mảng theo key, mỗi key giữ phần tử CUỐI CÙNG gặp được (không phải mảng).
 * @param items - Mảng phần tử đầu vào.
 * @param keyGetter - Hàm lấy key nhóm từ mỗi phần tử.
 * @returns Record ánh xạ key -> phần tử cuối cùng có key đó.
 */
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

/**
 * Format số tiền sang định dạng VNĐ theo chuẩn Việt Nam.
 * @param money - Số tiền dạng chuỗi hoặc number.
 * @returns Chuỗi tiền tệ VD "1.500.000 VNĐ". Trả "0 VNĐ" nếu money falsy và khác 0.
 */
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

/**
 * Tính tập hợp các ngày trong tuần (T2-CN) nằm trong khoảng startDate - endDate.
 * @param startDate - Chuỗi ngày bắt đầu.
 * @param endDate - Chuỗi ngày kết thúc.
 * @returns Set chứa mã ngày (VD "T2", "T3"...) active trong khoảng. Trả full 7 ngày nếu input thiếu/không hợp lệ.
 */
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

/**
 * Lấy nhãn tiếng Việt tương ứng với mã ngày.
 * @param day - Mã ngày ("T2".."T7", "CN").
 * @returns Nhãn tiếng Việt (VD "Thứ 2"). Trả undefined nếu day không khớp key nào (không có fallback).
 */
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
