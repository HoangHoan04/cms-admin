import { enumData } from "@/common/enums";
import { formatDateTime } from "@/common/helpers";
import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  DisplayAvailabilityDeviceItemDto,
  DisplayAvailabilityFilterDto,
  PaginationDto,
} from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import {
  useDisplayAvailabilityKpi,
  useDisplayAvailabilityTrend,
  usePaginationDisplayAvailability,
} from "@/hooks/display-availability";
import { excelService } from "@/services";
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Cpu,
  Download,
  Eye,
  Laptop,
  ListFilter,
  Monitor,
  Sparkles,
  TrendingUp,
  WifiOff,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DeviceTimelineSheet from "./device-timeline-sheet";

function getDefaultDates() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    from: firstDay.toISOString().slice(0, 10),
    to: now.toISOString().slice(0, 10),
  };
}

export default function DisplayAvailabilityPage() {
  const defaults = getDefaultDates();

  const [filters, setFilters] = useState<Record<string, any>>({
    fromDate: defaults.from,
    toDate: defaults.to,
  });

  const [appliedFilter, setAppliedFilter] = useState<DisplayAvailabilityFilterDto>({
    filterDateRange: {
      fromDate: defaults.from,
      toDate: defaults.to,
    },
    fromDate: defaults.from,
    toDate: defaults.to,
  });

  const [page, setPage] = useState(0);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [timelineOpen, setTimelineOpen] = useState(false);

  // Data Selectors
  const { data: branchOptions } = useSelectBoxBranch();
  const { data: groupOptions } = useSelectBoxDeviceGroup();

  const filterFields = useMemo<FilterField[]>(
    () => [
      {
        key: "filterDateRange",
        label: "Khoảng thời gian",
        type: "dateRange",
        placeholder: "Chọn từ ngày - đến ngày",
        col: 6,
      },
      {
        key: "branchId",
        label: "Chi nhánh",
        type: "select",
        placeholder: "Tất cả chi nhánh",
        col: 6,
        options: [
          { label: "Tất cả chi nhánh", value: "" },
          ...(branchOptions ?? []).map((b) => ({
            label: b.name,
            value: b.id,
          })),
        ],
      },
      {
        key: "groupId",
        label: "Nhóm thiết bị",
        type: "select",
        placeholder: "Tất cả nhóm",
        col: 6,
        options: [
          { label: "Tất cả nhóm", value: "" },
          ...(groupOptions ?? []).map((g) => ({
            label: g.name,
            value: g.id,
          })),
        ],
      },
      {
        key: "status",
        label: "Trạng thái",
        type: "select",
        placeholder: "Tất cả trạng thái",
        col: 6,
        options: [
          { label: "Tất cả trạng thái", value: "" },
          { label: "Đang trực tuyến (Online)", value: "ONLINE" },
          { label: "Ngoại tuyến (Offline)", value: "OFFLINE" },
          { label: "Lỗi cảnh báo (Error)", value: "ERROR" },
        ],
      },
    ],
    [branchOptions, groupOptions],
  );

  function handleSearch() {
    const fromDate = filters.filterDateRange?.fromDate || filters.fromDate || defaults.from;
    const toDate = filters.filterDateRange?.toDate || filters.toDate || defaults.to;

    setAppliedFilter({
      branchId: filters.branchId || undefined,
      groupId: filters.groupId || undefined,
      status: filters.status || undefined,
      search: filters.search || undefined,
      fromDate,
      toDate,
      filterDateRange: { fromDate, toDate },
    });
    setPage(0);
  }

  function handleClear() {
    setFilters({
      filterDateRange: null,
      branchId: null,
      groupId: null,
      status: null,
    });
    setAppliedFilter({
      fromDate: defaults.from,
      toDate: defaults.to,
      filterDateRange: {
        fromDate: defaults.from,
        toDate: defaults.to,
      },
    });
    setPage(0);
  }

  const paginationParams = useMemo<PaginationDto<DisplayAvailabilityFilterDto>>(
    () => ({
      skip: page * enumData.PAGE.PAGE_SIZE,
      take: enumData.PAGE.PAGE_SIZE,
      where: appliedFilter,
    }),
    [appliedFilter, page],
  );

  const { data: records, total, isLoading } = usePaginationDisplayAvailability(paginationParams);
  const { data: kpi } = useDisplayAvailabilityKpi(appliedFilter);
  const { data: trend } = useDisplayAvailabilityTrend(appliedFilter);

  const totalPages = Math.ceil(total / enumData.PAGE.PAGE_SIZE);

  // Format chart trends
  const trendChartData = useMemo(() => {
    return trend.map((d) => ({
      date: d.date.slice(5),
      "Độ sẵn sàng (%)": d.uptimeRate,
      "Trực tuyến": d.onlineCount,
      "Ngoại tuyến": d.offlineCount,
      "CPU (%)": d.avgCpu,
    }));
  }, [trend]);

  const handleExportExcel = () => {
    if (!records || records.length === 0) return;
    excelService.exportToExcel<DisplayAvailabilityDeviceItemDto>(
      records,
      [
        { key: "name", header: "Tên màn hình" },
        { key: "deviceCode", header: "Mã thiết bị" },
        {
          key: "branch",
          header: "Chi nhánh",
          exportFormatter: (_, item) => item.branch?.name || "—",
        },
        {
          key: "deviceGroup",
          header: "Nhóm thiết bị",
          exportFormatter: (_, item) => item.deviceGroup?.name || "—",
        },
        { key: "status", header: "Trạng thái hiện tại" },
        {
          key: "uptimeRate",
          header: "Tỷ lệ Uptime (%)",
          exportFormatter: (v) => `${v}%`,
        },
        {
          key: "uptimeHours",
          header: "Thời gian Uptime (giờ)",
          exportFormatter: (v) => `${v}h`,
        },
        {
          key: "downtimeHours",
          header: "Thời gian Downtime (giờ)",
          exportFormatter: (v) => `${v}h`,
        },
        {
          key: "avgCpu",
          header: "CPU trung bình",
          exportFormatter: (v) => (v != null ? `${v}%` : "—"),
        },
        {
          key: "avgRam",
          header: "RAM trung bình",
          exportFormatter: (v) => (v != null ? `${v}%` : "—"),
        },
        {
          key: "avgTemp",
          header: "Nhiệt độ TB (°C)",
          exportFormatter: (v) => (v != null ? `${v}°C` : "—"),
        },
        {
          key: "lastPingAt",
          header: "Ping cuối",
          exportFormatter: (v) => (v ? formatDateTime(v) : "—"),
        },
      ],
      `Bao_cao_hoat_dong_man_hinh_${appliedFilter.fromDate || "all"}_${appliedFilter.toDate || ""}`,
    );
  };

  const handleOpenTimeline = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    setTimelineOpen(true);
  };

  return (
    <BaseView>
      <div className="flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <Monitor className="size-6 text-primary" />
              Báo cáo hoạt động màn hình
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Theo dõi tính sẵn sàng (Availability), tỷ lệ Uptime/Downtime và sức khỏe phần cứng
              theo thời gian thực.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              className="gap-2 shadow-sm"
              onClick={handleExportExcel}
              disabled={isLoading || records.length === 0}
            >
              <Download className="size-4" />
              Xuất Excel
            </Button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <FilterCustom
          title="Bộ lọc báo cáo"
          fields={filterFields}
          filters={filters}
          onFiltersChange={setFilters}
          onSearch={handleSearch}
          onClear={handleClear}
        />

        {/* 4 Cards KPI Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Availability Rate */}
          <Card className="relative overflow-hidden border border-border/80 shadow-xs hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Sparkles className="size-16 text-primary" />
            </div>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Tỷ lệ sẵn sàng (Uptime)
                </span>
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <TrendingUp className="size-4.5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-foreground">
                  {kpi?.avgAvailabilityRate ?? 100}%
                </span>
                <span className="text-xs text-muted-foreground">trung bình kỳ</span>
              </div>
              <div className="mt-3 w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    (kpi?.avgAvailabilityRate ?? 100) >= 95
                      ? "bg-emerald-500"
                      : (kpi?.avgAvailabilityRate ?? 100) >= 80
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${kpi?.avgAvailabilityRate ?? 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Devices Live Status */}
          <Card className="relative overflow-hidden border border-border/80 shadow-xs hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Màn hình trực tuyến
                </span>
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <Laptop className="size-4.5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
                  {kpi?.onlineDevices ?? 0}
                </span>
                <span className="text-sm font-semibold text-muted-foreground">
                  / {kpi?.totalDevices ?? 0} màn hình
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  Online: {kpi?.onlineDevices ?? 0}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-rose-400" />
                  Offline: {kpi?.offlineDevices ?? 0}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Uptime vs Downtime Hours */}
          <Card className="relative overflow-hidden border border-border/80 shadow-xs hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Tổng thời gian vận hành
                </span>
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                  <Clock className="size-4.5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-foreground">
                  {kpi?.totalUptimeHours ? `${kpi.totalUptimeHours.toLocaleString("vi-VN")}h` : "0h"}
                </span>
                <span className="text-xs text-muted-foreground">hoạt động</span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="text-rose-500 font-medium flex items-center gap-1">
                  <WifiOff className="size-3" />
                  {kpi?.totalDowntimeHours ? `${kpi.totalDowntimeHours.toLocaleString("vi-VN")}h` : "0h"}{" "}
                  gián đoạn
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Hardware Health */}
          <Card className="relative overflow-hidden border border-border/80 shadow-xs hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Sức khỏe phần cứng TB
                </span>
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                  <Cpu className="size-4.5" />
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="p-1.5 rounded-lg bg-muted/40">
                  <p className="text-[10px] text-muted-foreground font-medium">CPU</p>
                  <p className="text-base font-bold text-foreground">
                    {kpi?.avgCpuUsage ? `${kpi.avgCpuUsage}%` : "—"}
                  </p>
                </div>
                <div className="p-1.5 rounded-lg bg-muted/40">
                  <p className="text-[10px] text-muted-foreground font-medium">RAM</p>
                  <p className="text-base font-bold text-foreground">
                    {kpi?.avgRamUsage ? `${kpi.avgRamUsage}%` : "—"}
                  </p>
                </div>
                <div className="p-1.5 rounded-lg bg-muted/40">
                  <p className="text-[10px] text-muted-foreground font-medium">Nhiệt độ</p>
                  <p className="text-base font-bold text-foreground">
                    {kpi?.avgTemperature ? `${kpi.avgTemperature}°C` : "—"}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground text-center">
                Trích xuất từ các chu kỳ nhịp tim (Heartbeats)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Uptime Rate Trend */}
          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <TrendingUp className="size-4.5 text-primary" />
                  Xu hướng sẵn sàng (Uptime %) theo ngày
                </span>
                <Badge variant="outline" className="text-xs font-normal">
                  {trendChartData.length} ngày
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trendChartData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">
                  Không có dữ liệu trong khoảng thời gian này
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart
                    data={trendChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="availGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/40" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Độ sẵn sàng (%)"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      fill="url(#availGrad)"
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Chart 2: Devices Online/Offline Distribution */}
          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BarChart3 className="size-4.5 text-primary" />
                  Số lượng màn hình Online / Offline theo ngày
                </span>
                <span className="text-xs text-muted-foreground">Thiết bị hoạt động</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trendChartData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">
                  Không có dữ liệu trong khoảng thời gian này
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={trendChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/40" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                    <Bar
                      dataKey="Trực tuyến"
                      stackId="a"
                      fill="#10b981"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="Ngoại tuyến"
                      stackId="a"
                      fill="#f43f5e"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Table */}
        <Card className="shadow-xs">
          <CardHeader className="pb-3 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <ListFilter className="size-4.5 text-primary" />
                  Bảng chi tiết hoạt động từng màn hình
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Dữ liệu tính toán trên chu kỳ khảo sát được chọn
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                Tổng cộng {total.toLocaleString("vi-VN")} màn hình
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/40 border-b">
                    {[
                      "#",
                      "Tên màn hình & Mã",
                      "Chi nhánh / Nhóm",
                      "Trạng thái live",
                      "Độ sẵn sàng (Uptime)",
                      "Thời lượng (h)",
                      "Tải TB (CPU / RAM / Temp)",
                      "Lần ping cuối",
                      "Thao tác",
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
                <tbody className="divide-y divide-border/60">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        {Array.from({ length: 9 }).map((_, j) => (
                          <td key={j} className="px-4 py-3.5">
                            <div className="h-4 bg-muted rounded w-full" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : records.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground text-sm">
                        Không tìm thấy màn hình nào phù hợp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    records.map((item, idx) => {
                      const isOnline = item.status === "ONLINE";
                      const rateColor =
                        item.uptimeRate >= 95
                          ? "text-emerald-600 dark:text-emerald-400"
                          : item.uptimeRate >= 80
                            ? "text-amber-500"
                            : "text-rose-500";

                      const barColor =
                        item.uptimeRate >= 95
                          ? "bg-emerald-500"
                          : item.uptimeRate >= 80
                            ? "bg-amber-500"
                            : "bg-rose-500";

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-3.5 text-muted-foreground text-xs">
                            {page * enumData.PAGE.PAGE_SIZE + idx + 1}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
                                onClick={() => handleOpenTimeline(item.id)}
                              >
                                {item.name}
                              </span>
                              <span className="text-xs font-mono text-muted-foreground">
                                {item.deviceCode}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col text-xs">
                              <span className="font-medium text-foreground">
                                {item.branch?.name || "Chưa gắn chi nhánh"}
                              </span>
                              <span className="text-muted-foreground">
                                {item.deviceGroup?.name || "Chưa phân nhóm"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            {isOnline ? (
                              <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30 gap-1 px-2.5 py-0.5">
                                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Online
                              </Badge>
                            ) : item.status === "ERROR" ? (
                              <Badge variant="destructive" className="gap-1 px-2.5 py-0.5">
                                <AlertTriangle className="size-3" />
                                Báo lỗi
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-muted-foreground gap-1 px-2.5 py-0.5">
                                <span className="size-1.5 rounded-full bg-gray-400" />
                                Offline
                              </Badge>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2 min-w-32">
                              <span className={`text-xs font-bold w-10 ${rateColor}`}>
                                {item.uptimeRate}%
                              </span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${barColor}`}
                                  style={{ width: `${item.uptimeRate}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                            <span className="font-semibold text-foreground">
                              {item.uptimeHours}h
                            </span>
                            <span className="text-muted-foreground ml-1">
                              / {item.downtimeHours}h tắt
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs">
                            {item.avgCpu != null || item.avgRam != null ? (
                              <div className="flex items-center gap-2">
                                <span className={item.avgCpu && item.avgCpu > 80 ? "text-rose-500 font-bold" : "text-muted-foreground"}>
                                  CPU {item.avgCpu ?? 0}%
                                </span>
                                <span className="text-border">|</span>
                                <span className={item.avgRam && item.avgRam > 85 ? "text-amber-500 font-bold" : "text-muted-foreground"}>
                                  RAM {item.avgRam ?? 0}%
                                </span>
                                {item.avgTemp != null && (
                                  <>
                                    <span className="text-border">|</span>
                                    <span className="text-muted-foreground">
                                      {item.avgTemp}°C
                                    </span>
                                  </>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground italic">
                                Chưa có heartbeat
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                            {item.lastPingAt ? formatDateTime(item.lastPingAt) : "—"}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 gap-1.5 text-xs"
                              onClick={() => handleOpenTimeline(item.id)}
                            >
                              <Eye className="size-3.5 text-primary" />
                              Xem nhịp tim
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <span className="text-xs text-muted-foreground">
                  Trang {page + 1} / {totalPages} (Tổng {total} bản ghi)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Trước
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                    const pageNum = idx;
                    return (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 text-xs p-0"
                        onClick={() => setPage(pageNum)}
                      >
                        {pageNum + 1}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    Sau
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Device Timeline Drawer */}
      <DeviceTimelineSheet
        deviceId={selectedDeviceId}
        open={timelineOpen}
        onClose={() => {
          setTimelineOpen(false);
          setSelectedDeviceId(null);
        }}
        fromDate={appliedFilter.fromDate}
        toDate={appliedFilter.toDate}
      />
    </BaseView>
  );
}
