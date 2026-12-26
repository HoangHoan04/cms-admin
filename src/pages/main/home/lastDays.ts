import type { DailyPoint } from "@/components/charts/DailyCharts";
import dayjs from "dayjs";

const DAYS = 7;
const DATE = "YYYY-MM-DD";

/** Khoảng 7 ngày gần nhất, tính cả hôm nay */
export const lastDaysRange = () => ({
  fromDate: dayjs()
    .subtract(DAYS - 1, "day")
    .format(DATE),
  toDate: dayjs().format(DATE),
});

/** Đủ mặt 7 ngày, ngày không có dữ liệu là 0 */
export const fillLastDays = (points: DailyPoint[]): DailyPoint[] => {
  const byDate = new Map(points.map((p) => [p.date, p.value]));
  return Array.from({ length: DAYS }, (_, i) => {
    const date = dayjs()
      .subtract(DAYS - 1 - i, "day")
      .format(DATE);
    return { date, value: byDate.get(date) ?? 0 };
  });
};
