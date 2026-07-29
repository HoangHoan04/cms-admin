import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PaginationDto, ProofOfPlayFilterDto } from "@/dto";
import { useSelectBoxDevice } from "@/hooks/device";
import {
  usePaginationProofOfPlay,
  useProofOfPlayDailyTrend,
  useProofOfPlayKpiStats,
} from "@/hooks/proof-of-play";
import {
  ActivityIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  FileAudioIcon,
  FileIcon,
  ImageIcon,
  ListIcon,
  MonitorIcon,
  TrendingUpIcon,
  VideoIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const EPopStatus: Record<
  string,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  SUCCESS: { label: "Thành công", variant: "default" },
  INTERRUPTED: { label: "Bị gián đoạn", variant: "secondary" },
  SKIPPED: { label: "Bị bỏ qua", variant: "destructive" },
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

function formatTotalDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function getEfficiency(durationServed: number, mediaDuration?: number): number {
  if (!mediaDuration || mediaDuration === 0) return 100;
  return Math.min(100, Math.round((durationServed / mediaDuration) * 100));
}

function MediaIcon({ fileType }: { fileType?: string }) {
  const type = (fileType ?? "").toUpperCase();
  if (type === "VIDEO" || type === "STREAM") return <VideoIcon className="size-4 text-blue-500" />;
  if (type === "IMAGE") return <ImageIcon className="size-4 text-amber-500" />;
  if (type === "AUDIO") return <FileAudioIcon className="size-4 text-cyan-500" />;
  return <FileIcon className="size-4 text-gray-400" />;
}

function EfficiencyBar({ value }: { value: number }) {
  const barColor = value >= 90 ? "bg-green-500" : value >= 60 ? "bg-amber-400" : "bg-red-500";
  const textColor =
    value >= 90 ? "text-green-600" : value >= 60 ? "text-amber-600" : "text-red-500";
  return (
    <div className="flex items-center gap-2 min-w-27.5">
      <span className={`text-xs font-semibold w-9 ${textColor}`}>{value}%</span>
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

const PAGE_SIZE = 10;

function getDefaultDates() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    from: firstDay.toISOString().slice(0, 10),
    to: now.toISOString().slice(0, 10),
  };
}

export default function PlayLogManagerPage() {
  const defaults = getDefaultDates();

  const [filters, setFilters] = useState<Record<string, any>>({
    fromDate: defaults.from,
    toDate: defaults.to,
  });

  const [appliedFilter, setAppliedFilter] = useState<ProofOfPlayFilterDto>({
    fromDate: defaults.from,
    toDate: defaults.to,
  });

  const [page, setPage] = useState(0);

  const { data: deviceOptions } = useSelectBoxDevice();

  const filterFields = useMemo<FilterField[]>(
    () => [
      {
        key: "fromDate",
        label: "Từ ngày",
        type: "date",
        placeholder: "Chọn ngày bắt đầu",
        col: 6,
      },
      {
        key: "toDate",
        label: "Đến ngày",
        type: "date",
        placeholder: "Chọn ngày kết thúc",
        col: 6,
      },
      {
        key: "deviceId",
        label: "Thiết bị",
        type: "select",
        placeholder: "Tất cả thiết bị",
        col: 6,
        options: [
          { label: "Tất cả thiết bị", value: "" },
          ...(deviceOptions ?? []).map((d) => ({
            label: d.name,
            value: d.id,
          })),
        ],
      },
      {
        key: "status",
        label: "Trạng thái",
        type: "select",
        placeholder: "Tất cả",
        col: 6,
        options: [
          { label: "Tất cả", value: "" },
          { label: "Thành công", value: "SUCCESS" },
          { label: "Bị gián đoạn", value: "INTERRUPTED" },
          { label: "Bị bỏ qua", value: "SKIPPED" },
        ],
      },
    ],
    [deviceOptions],
  );

  function handleSearch() {
    const f: ProofOfPlayFilterDto = {};
    if (filters.fromDate) f.fromDate = filters.fromDate;
    if (filters.toDate) f.toDate = filters.toDate;
    if (filters.deviceId) f.deviceId = filters.deviceId;
    if (filters.status) f.status = filters.status;
    setAppliedFilter(f);
    setPage(0);
  }

  function handleClear() {
    setFilters({ fromDate: defaults.from, toDate: defaults.to });
    setAppliedFilter({ fromDate: defaults.from, toDate: defaults.to });
    setPage(0);
  }

  const paginationParams = useMemo<PaginationDto<ProofOfPlayFilterDto>>(
    () => ({ skip: page * PAGE_SIZE, take: PAGE_SIZE, where: appliedFilter }),
    [appliedFilter, page],
  );

  const { data: records, total, isLoading } = usePaginationProofOfPlay(paginationParams);
  const { data: kpi } = useProofOfPlayKpiStats(appliedFilter);
  const { data: trend } = useProofOfPlayDailyTrend(appliedFilter);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const chartData = useMemo(
    () => trend.map((d) => ({ date: d.date.slice(5), "Lượt phát": d.count })),
    [trend],
  );

  const kpiCards = [
    {
      label: "Tổng lượt phát",
      value: (kpi?.totalPlays ?? 0).toLocaleString("vi-VN"),
      icon: <ActivityIcon className="size-5 text-blue-500" />,
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      label: "Tổng thời lượng",
      value: formatTotalDuration(kpi?.totalDurationServedSec ?? 0),
      icon: <ClockIcon className="size-5 text-green-500" />,
      bg: "bg-green-50 dark:bg-green-950/30",
    },
    {
      label: "Thiết bị hoạt động",
      value: (kpi?.totalDevices ?? 0).toString(),
      icon: <MonitorIcon className="size-5 text-amber-500" />,
      bg: "bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Tỷ lệ thành công",
      value: `${kpi?.successRate ?? 0}%`,
      icon: <CheckCircle2Icon className="size-5 text-purple-500" />,
      bg: "bg-purple-50 dark:bg-purple-950/30",
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Lịch sử phát &amp; Proof of Play
          </h1>
          <p className="text-sm text-muted-foreground">
            Chi tiết số lượt trình chiếu, thời lượng thực tế theo từng thiết bị &amp; media
          </p>
        </div>

        <FilterCustom
          title="Bộ lọc"
          fields={filterFields}
          filters={filters}
          onFiltersChange={setFilters}
          onSearch={handleSearch}
          onClear={handleClear}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <Card key={card.label} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4 pb-4">
                <div className={`inline-flex p-2.5 rounded-lg ${card.bg} mb-3`}>{card.icon}</div>
                <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
                <p className="text-2xl font-bold tracking-tight text-foreground mt-0.5">
                  {card.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUpIcon className="size-4 text-primary" />
              Xu hướng phát theo ngày
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                Không có dữ liệu trong khoảng thời gian này
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 13,
                    }}
                    labelStyle={{
                      color: "hsl(var(--foreground))",
                      fontWeight: 600,
                    }}
                    itemStyle={{ color: "hsl(var(--primary))" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Lượt phát"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#popGrad)"
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ListIcon className="size-4 text-primary" />
                Chi tiết lượt phát
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                {total.toLocaleString("vi-VN")} bản ghi
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    {[
                      "#",
                      "Media",
                      "Thiết bị",
                      "Playlist",
                      "Ngày giờ phát",
                      "Thời lượng",
                      "Hiệu suất",
                      "Trạng thái",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b animate-pulse">
                        {Array.from({ length: 8 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 bg-muted rounded w-full" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : records.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-12 text-center text-muted-foreground text-sm"
                      >
                        Không có dữ liệu. Hãy thử thay đổi bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    records.map((row, idx) => {
                      const efficiency = getEfficiency(row.durationServed, row.media?.duration);
                      const statusInfo = EPopStatus[row.status] ?? {
                        label: row.status,
                        variant: "outline" as const,
                      };
                      const dateStr = new Date(row.playedAt).toLocaleString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      });

                      return (
                        <tr key={row.id} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 text-muted-foreground text-xs">
                            {page * PAGE_SIZE + idx + 1}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="size-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                <MediaIcon fileType={row.media?.fileType} />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="font-medium text-foreground truncate max-w-50">
                                  {row.media?.name ?? "—"}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {row.media?.fileType ?? "—"}
                                  {row.media?.duration ? ` • ${row.media.duration}s` : ""}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="text-xs gap-1.5 font-normal">
                              <MonitorIcon className="size-3" />
                              {row.device?.name ?? row.deviceId.slice(0, 8)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            {row.playlist ? (
                              <Badge variant="secondary" className="text-xs gap-1 font-normal">
                                <ListIcon className="size-3" />
                                {row.playlist.name}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                            {dateStr}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-foreground">
                            {formatDuration(row.durationServed)}
                          </td>
                          <td className="px-4 py-3">
                            <EfficiencyBar value={efficiency} />
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={statusInfo.variant}
                              className="text-xs whitespace-nowrap"
                            >
                              {statusInfo.label}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20">
                <span className="text-xs text-muted-foreground">
                  Hiển thị {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} của{" "}
                  {total.toLocaleString("vi-VN")} bản ghi
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-7"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    <ChevronLeftIcon className="size-4" />
                  </Button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => (
                    <Button
                      key={i}
                      size="sm"
                      variant={page === i ? "default" : "outline"}
                      className="size-7 text-xs"
                      onClick={() => setPage(i)}
                    >
                      {i + 1}
                    </Button>
                  ))}
                  {totalPages > 5 && <span className="text-xs text-muted-foreground px-1">…</span>}
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-7"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    <ChevronRightIcon className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </BaseView>
  );
}
