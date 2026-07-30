import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePaginationDevice, useSendDeviceCommand } from "@/hooks/device";
import { useDeviceSocket } from "@/hooks/useDeviceSocket";
import { cn } from "@/lib/utils";
import {
  Activity,
  ActivityIcon,
  AlertTriangle,
  Camera,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  EyeOff,
  HardDrive,
  MoreVertical,
  Network,
  Power,
  RefreshCw,
  Search,
  Server,
  Tv,
  Wrench,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Pie, PieChart, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

export default function DeviceMonitorPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(enumData.DEVICE_STATUS.ALL.code);
  const [branchFilter, setBranchFilter] = useState<string>("ALL");

  const statusAnchorRef = useComboboxAnchor();
  const branchAnchorRef = useComboboxAnchor();

  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState<string | null>(null);
  const [expandedScreenshots, setExpandedScreenshots] = useState<Record<string, boolean>>({});

  const toggleScreenshot = (deviceId: string) => {
    setExpandedScreenshots((prev) => ({ ...prev, [deviceId]: !prev[deviceId] }));
  };

  const {
    data: devices,
    isLoading: isDevicesLoading,
    refetch,
  } = usePaginationDevice({
    skip: 0,
    take: 100,
    where: {
      name: "",
      deviceCode: "",
    },
  });

  const { data: branches } = useSelectBoxBranch();
  const { onSendCommand } = useSendDeviceCommand();
  useDeviceSocket();

  const stats = useMemo(() => {
    if (!devices || devices.length === 0) {
      return {
        total: 0,
        online: 0,
        offline: 0,
        pending: 0,
        error: 0,
        maintenance: 0,
        uptimeRate: 100,
        windows: 0,
        android: 0,
      };
    }
    const total = devices.length;
    const online = devices.filter((d) => d.status === enumData.DEVICE_STATUS.ONLINE.code).length;
    const offline = devices.filter((d) => d.status === enumData.DEVICE_STATUS.OFFLINE.code).length;
    const pending = devices.filter(
      (d) => d.status === enumData.DEVICE_STATUS.PENDING_ACTIVATION.code,
    ).length;
    const error = devices.filter((d) => d.status === enumData.DEVICE_STATUS.ERROR.code).length;
    const maintenance = devices.filter(
      (d) => d.status === enumData.DEVICE_STATUS.MAINTENANCE.code,
    ).length;

    const uptimeRate = Math.round((online / (total || 1)) * 100);
    const windows = devices.filter((d) => d.osType === enumData.OS_TYPE.WINDOWS.code).length;
    const android = devices.filter((d) => d.osType === enumData.OS_TYPE.ANDROID.code).length;

    return { total, online, offline, pending, error, maintenance, uptimeRate, windows, android };
  }, [devices]);

  const chartData = useMemo(() => {
    return [
      {
        name: enumData.DEVICE_STATUS.ONLINE.name,
        value: stats.online,
        fill: enumData.DEVICE_STATUS.ONLINE.color,
      },
      {
        name: enumData.DEVICE_STATUS.OFFLINE.name,
        value: stats.offline,
        fill: enumData.DEVICE_STATUS.OFFLINE.color,
      },
      {
        name: enumData.DEVICE_STATUS.PENDING_ACTIVATION.name,
        value: stats.pending,
        fill: enumData.DEVICE_STATUS.PENDING_ACTIVATION.color,
      },
      {
        name: enumData.DEVICE_STATUS.ERROR.name,
        value: stats.error,
        fill: enumData.DEVICE_STATUS.ERROR.color,
      },
      {
        name: enumData.DEVICE_STATUS.MAINTENANCE.name,
        value: stats.maintenance,
        fill: enumData.DEVICE_STATUS.MAINTENANCE.color,
      },
    ].filter((item) => item.value > 0);
  }, [stats]);

  const filteredDevices = useMemo(() => {
    if (!devices) return [];
    return devices.filter((device) => {
      const matchesSearch =
        device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.deviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (device.ipAddress && device.ipAddress.includes(searchTerm));

      const matchesStatus =
        statusFilter === enumData.DEVICE_STATUS.ALL.code || device.status === statusFilter;

      const matchesBranch =
        branchFilter === enumData.DEVICE_STATUS.ALL.code || device.branchId === branchFilter;

      return matchesSearch && matchesStatus && matchesBranch;
    });
  }, [devices, searchTerm, statusFilter, branchFilter]);

  const handleRemoteAction = async (deviceId: string, action: string, payload?: any) => {
    switch (action) {
      case enumData.REMOTE_ACTION_CONFIG.REBOOT.code:
        await onSendCommand({ deviceId, commandType: enumData.REMOTE_ACTION_CONFIG.REBOOT.code });
        break;
      case enumData.REMOTE_ACTION_CONFIG.SYNC_NOW.code:
        await onSendCommand({ deviceId, commandType: enumData.REMOTE_ACTION_CONFIG.SYNC_NOW.code });
        break;
      case enumData.REMOTE_ACTION_CONFIG.SCREENSHOT.code:
        await onSendCommand({
          deviceId,
          commandType: enumData.REMOTE_ACTION_CONFIG.SCREENSHOT.code,
        });
        setTimeout(() => refetch(), 5000);
        break;
      case enumData.REMOTE_ACTION_CONFIG.VOLUME_SET.code:
        await onSendCommand({
          deviceId,
          commandType: enumData.REMOTE_ACTION_CONFIG.VOLUME_SET.code,
          payloadJson: JSON.stringify({ level: payload }),
        });
        break;
      case enumData.REMOTE_ACTION_CONFIG.POWER_OFF.code:
        await onSendCommand({
          deviceId,
          commandType: enumData.REMOTE_ACTION_CONFIG.POWER_OFF.code,
        });
        break;
      case enumData.REMOTE_ACTION_CONFIG.POWER_ON.code:
        await onSendCommand({
          deviceId,
          commandType: enumData.REMOTE_ACTION_CONFIG.POWER_ON.code,
        });
        break;
    }
  };

  const getStatusColor = (status: string) => {
    return (enumData.DEVICE_STATUS as any)[status]?.colorName || "slate";
  };

  const getStatusBadge = (status: string) => {
    const matched = (enumData.DEVICE_STATUS as any)[status];
    if (matched) {
      return <Badge className={matched.colorClass}>{matched.name}</Badge>;
    }
    return <Badge variant="secondary">{status}</Badge>;
  };

  const [visibleCodes, setVisibleCodes] = useState<Record<string, boolean>>({});

  const toggleCodeVisibility = (deviceId: string) => {
    setVisibleCodes((prev) => ({ ...prev, [deviceId]: !prev[deviceId] }));
  };

  const statusItems = useMemo(
    () => [
      {
        status: enumData.DEVICE_STATUS.ONLINE,
        count: stats.online,
        icon: <ActivityIcon className="size-4" />,
      },
      {
        status: enumData.DEVICE_STATUS.OFFLINE,
        count: stats.offline,
        icon: <Server className="size-4" />,
      },
      {
        status: enumData.DEVICE_STATUS.PENDING_ACTIVATION,
        count: stats.pending,
        icon: <Zap className="size-4" />,
      },
      {
        status: enumData.DEVICE_STATUS.ERROR,
        count: stats.error,
        icon: <AlertTriangle className="size-4" />,
      },
      {
        status: enumData.DEVICE_STATUS.MAINTENANCE,
        count: stats.maintenance,
        icon: <Wrench className="size-4" />,
      },
    ],
    [stats],
  );

  return (
    <BaseView>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-linear-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
                <Tv className="size-6 text-indigo-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Bảng giám sát thiết bị</h1>
                <p className="text-muted-foreground text-sm flex items-center gap-2">
                  <Activity className="size-3.5" />
                  <span>Tổng quan hệ thống màn hình quảng cáo</span>
                  <Badge
                    variant="outline"
                    className="ml-2 border-emerald-500/30 text-emerald-600 bg-emerald-500/5"
                  >
                    <span className="relative flex h-2 w-2 mr-1">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    {stats.online}/{stats.total} trực tuyến
                  </Badge>
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-2 transition-all hover:scale-105"
          >
            <RefreshCw className="size-4" /> Làm mới
          </Button>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statusItems.map(({ status, count, icon }) => {
              const { colorClass, colorName } = status;
              return (
                <Card
                  key={status.code}
                  className={cn(
                    "relative overflow-hidden shadow-sm hover:shadow-md transition-all border",
                    colorClass,
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0 right-0 w-20 h-fit rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl",
                      `bg-${colorName}-500/20`,
                    )}
                  />
                  <CardHeader className="pb-1 flex flex-row items-center justify-between">
                    <CardDescription
                      className={cn(
                        "text-xs font-semibold uppercase tracking-wider",
                        `text-${colorName}-500`,
                      )}
                    >
                      {status.name}
                    </CardDescription>
                    <div className={cn("p-2 rounded-lg", colorClass)}>{icon}</div>
                  </CardHeader>
                  <CardContent>
                    <CardTitle className={cn("text-3xl font-extrabold", `text-${colorName}-500`)}>
                      {count}
                    </CardTitle>
                    <Progress
                      value={stats.total ? (count / stats.total) * 100 : 0}
                      className={cn("h-1.5 mt-2", colorClass)}
                      indicatorClassName={`bg-${colorName}-500`}
                    />
                    <p className="text-xs text-muted-foreground mt-1">/ {stats.total} thiết bị</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="xl:col-span-1">
            <Card className="relative overflow-hidden border-border/40 bg-card/50 backdrop-blur-sm shadow-sm flex flex-col justify-between h-full hover:shadow-md transition-all">
              <CardHeader className="p-4 pb-1">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Phân bố trạng thái
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 pb-2 flex-1 flex flex-col justify-center min-h-30 relative">
                {chartData.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground text-xs">
                    Không có thiết bị
                  </div>
                ) : (
                  <div className="relative w-full h-30">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={36}
                          outerRadius={50}
                          paddingAngle={3}
                          dataKey="value"
                        />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-background/95 border border-border/80 p-2 rounded-lg shadow-md text-xs font-sans">
                                  <span className="font-semibold" style={{ color: data.fill }}>
                                    {data.name}
                                  </span>
                                  <span className="ml-2 font-mono font-bold text-foreground">
                                    {data.value}
                                  </span>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-extrabold tracking-tight">{stats.total}</span>
                      <span className="text-[9px] uppercase text-muted-foreground font-semibold">
                        Thiết bị
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
              {chartData.length > 0 && (
                <div className="px-4 py-2 border-t border-border/10 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
                  {chartData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span
                        className="size-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="truncate text-muted-foreground">{item.name}</span>
                      <span className="font-mono font-bold ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
        <div className="bg-card/50 backdrop-blur-sm p-4 rounded-2xl border border-border/40 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm thiết bị theo tên, mã, IP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-background/50 border-border/60 focus-visible:ring-2 focus-visible:ring-indigo-500/30"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="w-44">
                <Combobox
                  value={statusFilter}
                  onValueChange={(val) => setStatusFilter(val ?? enumData.DEVICE_STATUS.ALL.code)}
                >
                  <div ref={statusAnchorRef}>
                    <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-xl border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-[color,box-shadow] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30">
                      <ComboboxValue placeholder="Tất cả trạng thái">
                        {Object.values(enumData.DEVICE_STATUS).find((s) => s.code === statusFilter)
                          ?.name || "Tất cả"}
                      </ComboboxValue>
                    </ComboboxTrigger>
                  </div>
                  <ComboboxContent
                    anchor={statusAnchorRef}
                    className="w-[--anchor-width] rounded-xl border-border/60 backdrop-blur-sm"
                  >
                    <ComboboxList>
                      {Object.values(enumData.DEVICE_STATUS).map((status) => (
                        <ComboboxItem key={status.code} value={status.code}>
                          <div className="flex items-center gap-2">
                            <span
                              className="size-2 rounded-full shrink-0"
                              style={{ backgroundColor: status.color }}
                            />
                            {status.name}
                          </div>
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              <div className="w-48">
                <Combobox
                  value={branchFilter}
                  onValueChange={(val) => setBranchFilter(val ?? "ALL")}
                >
                  <div ref={branchAnchorRef}>
                    <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-xl border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-[color,box-shadow] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30">
                      <ComboboxValue placeholder="Tất cả chi nhánh">
                        {branchFilter === "ALL"
                          ? "Tất cả chi nhánh"
                          : branches?.find((b) => b.id === branchFilter)?.name ||
                            "Tất cả chi nhánh"}
                      </ComboboxValue>
                    </ComboboxTrigger>
                  </div>
                  <ComboboxContent
                    anchor={branchAnchorRef}
                    className="w-[--anchor-width] rounded-xl border-border/60 backdrop-blur-sm"
                  >
                    <ComboboxList>
                      <ComboboxItem value="ALL">Tất cả chi nhánh</ComboboxItem>
                      {branches?.map((b) => (
                        <ComboboxItem key={b.id} value={b.id}>
                          {b.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl hover:bg-indigo-500/10 hover:text-indigo-500 transition-colors"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter(enumData.DEVICE_STATUS.ALL.code);
                  setBranchFilter("ALL");
                }}
              >
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>
        </div>
        {isDevicesLoading ? (
          <div className="flex flex-col items-center justify-center p-16 bg-card/50 backdrop-blur-sm rounded-2xl border border-border/40 min-h-[40vh]">
            <Spinner className="size-10 text-indigo-500" />
            <p className="mt-4 text-sm text-muted-foreground">Đang tải danh sách thiết bị...</p>
          </div>
        ) : filteredDevices.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 bg-card/50 backdrop-blur-sm rounded-2xl border border-dashed border-border/60 min-h-[40vh]">
            <div className="p-4 rounded-full bg-muted/30">
              <Tv className="size-12 text-muted-foreground" />
            </div>
            <p className="mt-4 font-medium text-muted-foreground">
              Không tìm thấy thiết bị phù hợp
            </p>
            <p className="text-sm text-muted-foreground">
              Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDevices.map((device) => {
              const statusColor = getStatusColor(device.status);
              const isCodeVisible = visibleCodes[device.id] || false;

              return (
                <div
                  key={device.id}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02]",
                    `border-${statusColor}-500/20 hover:border-${statusColor}-500/40`,
                  )}
                >
                  <div
                    className={cn(
                      "absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl",
                      `bg-${statusColor}-500`,
                    )}
                  />

                  <div
                    className={cn(
                      "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
                      `bg-linear-to-br from-${statusColor}-500/5 via-transparent to-transparent`,
                    )}
                  />

                  <div className="p-5 relative z-10">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="relative shrink-0">
                            <span className={cn("flex h-2.5 w-2.5 relative")}>
                              <span
                                className={cn(
                                  "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                                  `bg-${statusColor}-400`,
                                )}
                              />
                              <span
                                className={cn(
                                  "relative inline-flex rounded-full h-2.5 w-2.5",
                                  `bg-${statusColor}-500`,
                                )}
                              />
                            </span>
                            <span className="sr-only">{device.status}</span>
                          </div>
                          <h3 className="font-bold text-base truncate">{device.name}</h3>
                        </div>
                        <div className="flex flex-col items-start gap-2 mt-1">
                          <div className="flex items-center gap-2">
                            <code className="text-[10px] font-mono bg-muted/50 px-1.5 py-0.5 rounded border border-border/40 text-muted-foreground">
                              {isCodeVisible ? device.deviceCode : "••••••••••••"}
                            </code>
                            <button
                              type="button"
                              onClick={() => toggleCodeVisibility(device.id)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              aria-label={isCodeVisible ? "Ẩn mã thiết bị" : "Hiển thị mã thiết bị"}
                            >
                              {isCodeVisible ? (
                                <EyeOff className="size-3.5" />
                              ) : (
                                <Eye className="size-3.5" />
                              )}
                            </button>
                          </div>
                          {device.branch && (
                            <div className="flex items-center gap-1 text-muted-foreground px-1.5 py-0.5 rounded border border-border/40 text-[10px]">
                              <span> Chi nhánh</span>
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0 h-4 border-border/60 bg-background/50"
                              >
                                {device.branch.name}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-indigo-500/10 hover:text-indigo-500 transition-colors"
                          >
                            <MoreVertical className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="rounded-xl border-border/60 backdrop-blur-sm min-w-40"
                        >
                          <DropdownMenuItem
                            onClick={() => handleRemoteAction(device.id, "SCREENSHOT")}
                            className="gap-2"
                          >
                            <Camera className="size-4" /> Chụp màn hình
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleRemoteAction(device.id, "SYNC")}
                            className="gap-2"
                          >
                            <RefreshCw className="size-4" /> Đồng bộ
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleRemoteAction(device.id, "REBOOT")}
                            className="gap-2"
                          >
                            <RefreshCw className="size-4 text-amber-500" /> Khởi động lại
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleRemoteAction(device.id, "TOGGLE_POWER")}
                            className="gap-2"
                          >
                            <Power className="size-4 text-rose-500" /> Bật/Tắt nguồn
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-xs">
                        {getStatusBadge(device.status)}
                        {device.currentLayoutName && (
                          <Badge
                            variant="secondary"
                            className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
                          >
                            {device.currentLayoutName}
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm bg-muted/30 rounded-xl p-3 border border-border/30">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Network className="size-3.5" />
                          <span className="font-mono text-xs">{device.ipAddress || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Cpu className="size-3.5" />
                          <span className="text-xs">{device.osVersion || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <HardDrive className="size-3.5" />
                          <span className="text-xs">
                            {device.manufacturer || "N/A"} {device.model || ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Activity className="size-3.5" />
                          <span className="text-xs">
                            {device.lastPingAt
                              ? new Date(device.lastPingAt).toLocaleString("vi-VN")
                              : "Chưa ping"}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleScreenshot(device.id)}
                        className="w-full justify-between text-xs hover:bg-indigo-500/5 hover:text-indigo-600 dark:hover:text-indigo-400 py-1.5 h-8 rounded-xl border border-border/45"
                      >
                        <span className="flex items-center gap-1.5 font-medium">
                          <Camera className="size-3.5" />
                          Ảnh chụp màn hình
                        </span>
                        {expandedScreenshots[device.id] ? (
                          <ChevronUp className="size-4 opacity-60" />
                        ) : (
                          <ChevronDown className="size-4 opacity-60" />
                        )}
                      </Button>

                      {expandedScreenshots[device.id] && (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-border/40 bg-muted/20 group/screenshot animate-in fade-in slide-in-from-top-1 duration-200">
                          {device.latestScreenshot?.imageUrl ? (
                            <div
                              className="w-full h-full cursor-zoom-in"
                              onClick={() =>
                                setPreviewScreenshotUrl(device.latestScreenshot?.imageUrl || null)
                              }
                            >
                              <img
                                src={device.latestScreenshot.imageUrl}
                                alt="Screenshot"
                                className="object-cover w-full h-full transition-transform duration-300 group-hover/screenshot:scale-105"
                              />
                              <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover/screenshot:opacity-100 transition-opacity duration-200 flex items-end justify-start p-3">
                                <span className="text-white text-xs font-medium backdrop-blur-sm bg-black/30 px-2 py-1 rounded-lg flex items-center gap-1">
                                  <Camera className="size-3" /> Xem ảnh lớn
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                              <Camera className="size-8 mb-2 opacity-30" />
                              <span className="text-xs">Chưa có ảnh chụp</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/30 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>Lần cuối ping</span>
                      <span className="font-mono">
                        {device.lastPingAt
                          ? new Date(device.lastPingAt).toLocaleString("vi-VN")
                          : "Không xác định"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!previewScreenshotUrl} onOpenChange={() => setPreviewScreenshotUrl(null)}>
        <DialogContent className="max-w-4xl rounded-2xl border-border/60 backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="size-5 text-indigo-500" />
              Ảnh chụp màn hình thực tế
            </DialogTitle>
            <DialogDescription>
              Ảnh chụp trạng thái hiển thị của thiết bị tại thời điểm gần nhất.
            </DialogDescription>
          </DialogHeader>
          <div className="aspect-video w-full rounded-xl overflow-hidden border bg-black/5 flex items-center justify-center">
            {previewScreenshotUrl && (
              <img
                src={previewScreenshotUrl}
                alt="Screenshot Preview"
                className="max-h-full max-w-full object-contain"
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewScreenshotUrl(null)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </BaseView>
  );
}
