import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";

export interface DailyPoint {
  /** YYYY-MM-DD */
  date: string;
  value: number;
}

interface DailyChartProps {
  data: DailyPoint[];
  /** Tên của số liệu, hiện trong chú thích */
  name: string;
  format?: (value: number) => string;
  className?: string;
}

const margin = { top: 16, right: 44, bottom: 0, left: 0 };
const tick = { fill: "var(--muted-foreground)", fontSize: 11 };

const shortDay = (date: string, index: number) => {
  const d = dayjs(date);
  if (d.isSame(dayjs(), "day")) return "Nay";
  return index === 0 || d.date() === 1 ? d.format("DD/MM") : d.format("DD");
};

const axes = {
  x: {
    dataKey: "date",
    tickLine: false,
    axisLine: { stroke: "var(--border)" },
    tick,
    tickFormatter: shortDay,
    interval: "preserveStartEnd",
    minTickGap: 12,
  },
  y: { tickLine: false, axisLine: false, tick, width: 40 },
} as const;

const tooltip = (name: string, format: (value: number) => string) => (
  <Tooltip
    isAnimationActive={false}
    cursor={{ stroke: "var(--line-strong)", fill: "var(--muted)", fillOpacity: 0.6 }}
    content={({ active, payload }) => {
      const point = active && (payload?.[0]?.payload as DailyPoint | undefined);
      return point ? (
        <ChartTooltip
          title={dayjs(point.date).format("DD/MM/YYYY")}
          rows={[{ label: name, value: format(point.value) }]}
        />
      ) : null;
    }}
  />
);

const plain = (value: number) => value.toLocaleString("vi-VN");

/** Đường theo ngày của một số liệu, điểm cuối được ghi giá trị */
export function DailyLine({
  data,
  name,
  format = plain,
  domain,
  className,
}: DailyChartProps & { domain?: [number, number] }) {
  const last = data.length - 1;
  return (
    <div role="img" aria-label={`${name} theo ngày`} className={cn("h-40", className)}>
      <ResponsiveContainer>
        <LineChart data={data} margin={margin}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis {...axes.x} padding={{ left: 8, right: 8 }} />
          <YAxis {...axes.y} domain={domain ?? [0, "auto"]} tickCount={3} />
          {tooltip(name, format)}
          <Line
            dataKey="value"
            stroke="var(--primary)"
            strokeWidth={2}
            isAnimationActive={false}
            dot={({ index, cx, cy }) =>
              index === last ? (
                <g key="last">
                  <circle
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill="var(--primary)"
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                  <text
                    x={(cx ?? 0) + 8}
                    y={(cy ?? 0) + 4}
                    className="fill-foreground text-xs font-semibold"
                  >
                    {format(data[last].value)}
                  </text>
                </g>
              ) : (
                <g key={index} />
              )
            }
            activeDot={{ r: 4, stroke: "var(--background)", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Cột theo ngày của một số liệu, cột cao nhất được ghi giá trị */
export function DailyBars({ data, name, format = plain, className }: DailyChartProps) {
  const max = Math.max(...data.map((d) => d.value));
  const peak = max > 0 ? data.findIndex((d) => d.value === max) : -1;
  return (
    <div role="img" aria-label={`${name} theo ngày`} className={cn("h-40", className)}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ ...margin, right: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis {...axes.x} />
          <YAxis {...axes.y} allowDecimals={false} tickCount={3} />
          {tooltip(name, format)}
          <Bar
            dataKey="value"
            fill="var(--primary)"
            radius={[4, 4, 0, 0]}
            maxBarSize={20}
            isAnimationActive={false}
            label={({ index, x, y, width, value }) =>
              index === peak ? (
                <text
                  key="peak"
                  x={Number(x) + Number(width) / 2}
                  y={Number(y) - 5}
                  textAnchor="middle"
                  className="fill-foreground text-xs font-semibold"
                >
                  {format(Number(value))}
                </text>
              ) : (
                <g key={index} />
              )
            }
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
