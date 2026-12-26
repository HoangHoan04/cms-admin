import { formatTime } from "@/common/helpers";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import { Segmented } from "@/components/common/Segmented";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { devicePaths } from "@/components/device/paths";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import type { DeviceHeartbeatRecordDto } from "@/dto";
import { useDeviceTimeline } from "@/hooks/display-availability";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type MetricKey = "cpuUsage" | "ramUsage" | "temperature";

const METRICS: Record<MetricKey, { name: string; unit: string; warnAt: number }> = {
  cpuUsage: { name: "CPU", unit: "%", warnAt: 85 },
  ramUsage: { name: "RAM", unit: "%", warnAt: 90 },
  temperature: { name: "Nhiệt độ", unit: "°C", warnAt: 70 },
};
const metricKeys = Object.keys(METRICS) as MetricKey[];

const HOURS = 24;
const HOUR_MS = 3_600_000;
/** Thiết bị báo về mỗi 5 phút, lỡ hai lần liền thì xem như mất kết nối */
const GAP_MS = 12 * 60_000;
const ROWS = 20;

const text = (value: number | null | undefined, unit: string) =>
  value === null || value === undefined ? "Chưa có" : `${Math.round(value)}${unit}`;

/** Sức khoẻ của một màn hình trong 24 giờ gần nhất */
export default function DeviceTimelinePanel({
  deviceId,
  onClose,
}: {
  deviceId: string;
  onClose: () => void;
}) {
  const { data, isLoading } = useDeviceTimeline(deviceId);
  const [metric, setMetric] = useState<MetricKey>("ramUsage");
  const device = data?.device;
  const beats = data?.heartbeats ?? [];
  const latest = beats.at(-1);

  return (
    <DetailPanel
      open
      onClose={onClose}
      title={device?.name ?? "Màn hình"}
      loading={isLoading}
      notFound={!device && "Không tìm thấy màn hình này."}
      fullPath={devicePaths.detail(deviceId)}
      footer={
        <Button variant="outline" asChild>
          <Link to={devicePaths.detail(deviceId)}>
            <ArrowUpRight />
            Mở màn hình
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <DeviceStatusTag status={device?.status ?? ""} />
          {device?.branchName}
          <span className="font-mono text-xs">{device?.deviceCode}</span>
        </div>

        <dl className="grid grid-cols-4 gap-3">
          {metricKeys.map((key) => {
            const { name, unit, warnAt } = METRICS[key];
            const value = latest?.[key];
            return (
              <div key={key}>
                <dt className="text-xs text-muted-foreground">{name}</dt>
                <dd
                  className={cn(
                    "text-lg font-semibold tabular-nums",
                    (value ?? 0) >= warnAt && "text-bad",
                  )}
                >
                  {text(value, unit)}
                </dd>
              </div>
            );
          })}
          <div>
            <dt className="text-xs text-muted-foreground">Số nhịp</dt>
            <dd className="text-lg font-semibold tabular-nums">{beats.length}</dd>
          </div>
        </dl>

        {beats.length ? (
          <>
            <section>
              <h3 className="mb-2 font-semibold">24 giờ qua</h3>
              <SignalTrack beats={beats} />
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-semibold">{METRICS[metric].name} theo giờ</h3>
                <Segmented
                  label="Số liệu"
                  value={metric}
                  onChange={setMetric}
                  options={metricKeys.map((key) => ({ value: key, label: METRICS[key].name }))}
                />
              </div>
              <MetricLine beats={beats} metric={metric} />
            </section>

            <section>
              <h3 className="mb-2 font-semibold">Nhật ký nhịp</h3>
              <table className="w-full tabular-nums">
                <thead>
                  <tr className="h-8 bg-surface-2 text-right text-xs text-muted-foreground">
                    <th className="px-2 text-left font-medium">Thời gian</th>
                    <th className="px-2 font-medium">CPU</th>
                    <th className="px-2 font-medium">RAM</th>
                    <th className="px-2 font-medium">Nhiệt độ</th>
                    <th className="px-2 font-medium">Bộ nhớ trống</th>
                  </tr>
                </thead>
                <tbody>
                  {beats
                    .slice(-ROWS)
                    .reverse()
                    .map((b) => (
                      <tr key={b.id} className="h-9 border-b border-border text-right">
                        <td className="px-2 text-left font-mono text-xs">
                          {formatTime(b.createdAt, "HH:mm:ss")}
                        </td>
                        <td className="px-2">{text(b.cpuUsage, "%")}</td>
                        <td className="px-2">{text(b.ramUsage, "%")}</td>
                        <td className="px-2">{text(b.temperature, "°C")}</td>
                        <td className="px-2">
                          {b.storageFreeMb
                            ? `${b.storageFreeMb.toLocaleString("vi-VN")} MB`
                            : "Chưa có"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </section>
          </>
        ) : (
          <p className="text-muted-foreground">Thiết bị không báo về lần nào trong 24 giờ qua.</p>
        )}
      </div>
    </DetailPanel>
  );
}

/** Các quãng có tín hiệu trong 24 giờ, chỗ trống là lúc mất kết nối */
function SignalTrack({ beats }: { beats: DeviceHeartbeatRecordDto[] }) {
  const [end] = useState(Date.now);
  const start = end - HOURS * HOUR_MS;
  const spans: { from: number; to: number }[] = [];
  beats.forEach((b) => {
    const at = new Date(b.createdAt).getTime();
    const last = spans.at(-1);
    if (last && at - last.to <= GAP_MS) last.to = at;
    else spans.push({ from: at, to: at });
  });
  const left = (at: number) => ((at - start) / (end - start)) * 100;
  const time = (at: number) => dayjs(at).format("HH:mm");

  return (
    <>
      <div className="relative h-3.5 overflow-hidden rounded-[3px] bg-muted">
        {spans.map((s) => (
          <span
            key={s.from}
            title={`Có tín hiệu từ ${time(s.from)} đến ${time(s.to)}`}
            className="absolute inset-y-0 min-w-0.5 bg-dot-ok"
            style={{ left: `${left(s.from)}%`, width: `${left(s.to) - left(s.from)}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
        {[24, 18, 12, 6, 0].map((ago) => (
          <span key={ago}>{ago ? time(end - ago * HOUR_MS) : "Bây giờ"}</span>
        ))}
      </div>
      <div className="mt-2 flex gap-4 text-xs text-ink-2">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-dot-ok" />
          Có tín hiệu
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] border border-border bg-muted" />
          Mất kết nối
        </span>
      </div>
    </>
  );
}

function MetricLine({ beats, metric }: { beats: DeviceHeartbeatRecordDto[]; metric: MetricKey }) {
  const { name, unit } = METRICS[metric];
  const points = beats.map((b) => ({ at: new Date(b.createdAt).getTime(), value: b[metric] }));
  const tick = { fill: "var(--muted-foreground)", fontSize: 11 };
  return (
    <div role="img" aria-label={`${name} trong 24 giờ qua`} className="h-40">
      <ResponsiveContainer>
        <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="at"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(at: number) => dayjs(at).format("HH:mm")}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
            tick={tick}
            minTickGap={32}
          />
          <YAxis
            domain={[0, 100]}
            tickCount={3}
            width={32}
            tickLine={false}
            axisLine={false}
            tick={tick}
          />
          <Tooltip
            isAnimationActive={false}
            cursor={{ stroke: "var(--line-strong)" }}
            content={({ active, payload }) => {
              const point =
                active && (payload?.[0]?.payload as (typeof points)[number] | undefined);
              return point ? (
                <ChartTooltip
                  title={dayjs(point.at).format("HH:mm DD/MM")}
                  rows={[{ label: name, value: text(point.value, unit) }]}
                />
              ) : null;
            }}
          />
          <Line
            dataKey="value"
            stroke="var(--primary)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            activeDot={{ r: 4, stroke: "var(--background)", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
