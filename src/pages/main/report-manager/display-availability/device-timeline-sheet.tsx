import { formatDateTime } from "@/common/helpers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { useDeviceTimeline } from "@/hooks/display-availability";
import {
  Activity,
  Cpu,
  Info,
  Monitor,
  Radio,
  Thermometer,
} from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DeviceTimelineSheetProps {
  deviceId: string | null;
  open: boolean;
  onClose: () => void;
  fromDate?: string;
  toDate?: string;
}

export default function DeviceTimelineSheet({
  deviceId,
  open,
  onClose,
  fromDate,
  toDate,
}: DeviceTimelineSheetProps) {
  const { data, isLoading } = useDeviceTimeline(
    deviceId,
    fromDate && toDate ? { fromDate, toDate } : undefined,
  );

  const device = data?.device;
  const heartbeats = data?.heartbeats || [];

  const chartData = useMemo(() => {
    return heartbeats.map((hb) => {
      const timeStr = hb.createdAt
        ? new Date(hb.createdAt).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "";
      return {
        time: timeStr,
        cpu: hb.cpuUsage ?? 0,
        ram: hb.ramUsage ?? 0,
        temp: hb.temperature ?? 0,
      };
    });
  }, [heartbeats]);

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl md:max-w-3xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0 bg-muted/20">
          <div className="flex items-center justify-between pr-6">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Monitor className="size-5" />
              </div>
              <div>
                <SheetTitle className="text-lg font-bold">
                  {device?.name || "Chi tiết hoạt động thiết bị"}
                </SheetTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Mã: <span className="font-mono">{device?.deviceCode}</span> | Chi nhánh:{" "}
                  {device?.branchName || "N/A"}
                </p>
              </div>
            </div>
            {device?.status === "ONLINE" ? (
              <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30 gap-1.5 px-3 py-1">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                Đang trực tuyến
              </Badge>
            ) : (
              <Badge variant="outline" className="text-muted-foreground gap-1.5 px-3 py-1">
                <span className="size-2 rounded-full bg-gray-400" />
                Ngoại tuyến
              </Badge>
            )}
          </div>
        </SheetHeader>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <Spinner className="size-8 text-primary" />
          </div>
        ) : !data ? (
          <div className="flex-1 flex items-center justify-center p-12 text-muted-foreground">
            Không tìm thấy thông tin nhịp tim của thiết bị
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Thống kê nhanh */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border bg-card/50 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Cpu className="size-3.5 text-blue-500" />
                  CPU hiện tại
                </div>
                <span className="text-xl font-bold mt-1 text-foreground">
                  {heartbeats.length > 0 && heartbeats[heartbeats.length - 1].cpuUsage != null
                    ? `${heartbeats[heartbeats.length - 1].cpuUsage}%`
                    : "N/A"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border bg-card/50 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Activity className="size-3.5 text-indigo-500" />
                  RAM hiện tại
                </div>
                <span className="text-xl font-bold mt-1 text-foreground">
                  {heartbeats.length > 0 && heartbeats[heartbeats.length - 1].ramUsage != null
                    ? `${heartbeats[heartbeats.length - 1].ramUsage}%`
                    : "N/A"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border bg-card/50 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Thermometer className="size-3.5 text-amber-500" />
                  Nhiệt độ
                </div>
                <span className="text-xl font-bold mt-1 text-foreground">
                  {heartbeats.length > 0 && heartbeats[heartbeats.length - 1].temperature != null
                    ? `${heartbeats[heartbeats.length - 1].temperature}°C`
                    : "N/A"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border bg-card/50 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Radio className="size-3.5 text-emerald-500" />
                  Tổng nhịp tim
                </div>
                <span className="text-xl font-bold mt-1 text-foreground">
                  {heartbeats.length} lần
                </span>
              </div>
            </div>

            {/* Biểu đồ thông số phần cứng theo thời gian */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Activity className="size-4 text-primary" />
                    Biến thiên tải phần cứng (CPU, RAM, Nhiệt độ)
                  </span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {heartbeats.length} mốc ghi gần nhất
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <div className="h-44 flex items-center justify-center text-sm text-muted-foreground">
                    Chưa có dữ liệu nhịp tim trong khoảng thời gian này
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="cpuColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="ramColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/40" />
                      <XAxis dataKey="time" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 100]} />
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
                        dataKey="cpu"
                        name="CPU (%)"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fill="url(#cpuColor)"
                      />
                      <Area
                        type="monotone"
                        dataKey="ram"
                        name="RAM (%)"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        fill="url(#ramColor)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Bảng chi tiết các mốc Heartbeats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Info className="size-4 text-primary" />
                  Nhật ký nhịp tim (Heartbeats)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto max-h-80">
                  <table className="w-full text-xs">
                    <thead className="bg-muted/50 sticky top-0 border-b">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">Thời gian</th>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">CPU</th>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">RAM</th>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">Nhiệt độ</th>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">Mạng</th>
                        <th className="text-left px-3 py-2 font-medium text-muted-foreground">Trống (MB)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {heartbeats.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-6 text-muted-foreground">
                            Không có bản ghi nào
                          </td>
                        </tr>
                      ) : (
                        [...heartbeats].reverse().map((hb) => (
                          <tr key={hb.id} className="hover:bg-muted/30">
                            <td className="px-3 py-2 whitespace-nowrap text-muted-foreground font-mono">
                              {formatDateTime(hb.createdAt)}
                            </td>
                            <td className="px-3 py-2">
                              {hb.cpuUsage != null ? (
                                <span className={hb.cpuUsage > 85 ? "text-rose-500 font-bold" : ""}>
                                  {hb.cpuUsage}%
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-3 py-2">
                              {hb.ramUsage != null ? (
                                <span className={hb.ramUsage > 85 ? "text-amber-500 font-bold" : ""}>
                                  {hb.ramUsage}%
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-3 py-2">
                              {hb.temperature != null ? `${hb.temperature}°C` : "—"}
                            </td>
                            <td className="px-3 py-2 capitalize">{hb.networkType || "—"}</td>
                            <td className="px-3 py-2 font-mono">{hb.storageFreeMb ? `${hb.storageFreeMb} MB` : "—"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
