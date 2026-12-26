import type { DailyPoint } from "@/components/charts/DailyCharts";
import type { FilterField } from "@/components/layout/FilterCustom";
import { useTableList } from "@/hooks/table-list";
import dayjs from "dayjs";
import { useMemo } from "react";

const DATE = "YYYY-MM-DD";
const DEFAULT_DAYS = 7;

export type DateRange = [string, string];

const defaultRange = (): DateRange => [
  dayjs()
    .subtract(DEFAULT_DAYS - 1, "day")
    .format(DATE),
  dayjs().format(DATE),
];

export const rangeField: FilterField = { key: "range", label: "Thời gian", type: "dateRange" };

/** Bộ lọc của một trang báo cáo, luôn có khoảng ngày và mặc định là 7 ngày gần nhất */
export function useReportList<F extends object>(urlKeys: (keyof F & string)[] = []) {
  const list = useTableList<F & { range?: DateRange }>(
    { range: defaultRange() } as F & { range?: DateRange },
    urlKeys as never,
  );
  const [from, to] = list.filter.range ?? defaultRange();

  const { params, where } = useMemo(() => {
    const { range: _range, ...rest } = list.params.where as F & { range?: DateRange };
    const conditions = { ...rest, fromDate: from, toDate: to } as unknown as F;
    return { params: { ...list.params, where: conditions }, where: conditions };
  }, [list.params, from, to]);

  return {
    list: {
      ...list,
      // Bỏ khoảng ngày thì quay về mặc định, báo cáo không bao giờ quét toàn bộ dữ liệu
      filter: { ...list.filter, range: [from, to] as DateRange },
      clear: () => {
        list.clear();
        list.setFilter({ range: defaultRange() } as never);
      },
    },
    params,
    where,
    from,
    to,
    days: dayjs(to).diff(from, "day") + 1,
  };
}

/** Đủ mặt mọi ngày trong khoảng, ngày không có dữ liệu là 0 */
export const fillDays = (points: DailyPoint[], from: string, days: number): DailyPoint[] => {
  const byDate = new Map(points.map((p) => [p.date, p.value]));
  return Array.from({ length: days }, (_, i) => {
    const date = dayjs(from).add(i, "day").format(DATE);
    return { date, value: byDate.get(date) ?? 0 };
  });
};
