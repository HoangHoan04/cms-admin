import type { DailyPoint } from "./DailyCharts";

export const percent = (value: number) =>
  `${value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;

/** Trục phần trăm bắt đầu từ 0, chỉ thu hẹp khi mọi ngày đều rất cao để còn thấy khác biệt */
export const availabilityDomain = (points: DailyPoint[]): [number, number] => {
  const min = Math.min(...points.map((p) => p.value));
  return [min >= 90 ? 90 : 0, 100];
};
