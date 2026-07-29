import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import { RowActions } from "@/components/layout/RowActions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useDeviceCommands,
  useDeviceDetail,
  useDeviceHeartbeats,
  useDeviceScreenshots,
  useSendDeviceCommand,
} from "@/hooks/device";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Camera, History, Info, Monitor, RefreshCw, Terminal } from "lucide-react";
import { useParams } from "react-router-dom";

function fmt(value: unknown, suffix = ""): string {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (value instanceof Date) return value.toLocaleString("vi-VN");
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d.toLocaleString("vi-VN");
  }
  return `${value}${suffix}`;
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="text-sm font-medium wrap-break-word">{value ?? "-"}</div>
    </div>
  );
}

export default function DeviceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, refetch } = useDeviceDetail(id);
  const { data: screenshots, refetch: refetchScreenshots } = useDeviceScreenshots(id);
  const { data: commands } = useDeviceCommands(id);
  const { data: heartbeats } = useDeviceHeartbeats(id);
  const { onSendCommand, isLoading: isSendingCommand } = useSendDeviceCommand();

  const statusMeta =
    data?.status && data.status in enumData.DEVICE_STATUS
      ? enumData.DEVICE_STATUS[data.status as keyof typeof enumData.DEVICE_STATUS]
      : {
          name: data?.status || "-",
          color: "#808080",
        };

  const handleScreenshot = async () => {
    if (!data) return;
    await onSendCommand({ deviceId: data.id, commandType: "SCREENSHOT" });
    setTimeout(() => refetchScreenshots(), 5000);
  };

  if (isLoading || !data) {
    return (
      <BaseView>
        <div className="flex items-center justify-center p-12">
          <Spinner className="size-8 text-primary" />
        </div>
      </BaseView>
    );
  }

  const latestScreenshot = screenshots?.[0] || data.latestScreenshot || null;

  return (
    <BaseView>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-xl font-semibold">{data.name}</h1>
        <StatusTag value={statusMeta.name} color={statusMeta.color} />
        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isSendingCommand}
            onClick={handleScreenshot}
          >
            <Camera className="mr-2 size-4" />
            Chụp màn hình
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 size-4" />
            Làm mới
          </Button>
          <RowActions
            actions={[
              CommonActions.update(
                () =>
                  router.push(
                    ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.EDIT_DEVICE.path.replace(
                      ":id",
                      data.id,
                    ),
                  ),
                "Chỉnh sửa",
              ),
            ]}
          />
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" className="gap-1.5">
            <Info className="size-4" /> Tổng quan
          </TabsTrigger>
          <TabsTrigger value="screenshots" className="gap-1.5">
            <Camera className="size-4" /> Ảnh chụp màn hình
          </TabsTrigger>
          <TabsTrigger value="commands" className="gap-1.5">
            <Terminal className="size-4" /> Lệnh
          </TabsTrigger>
          <TabsTrigger value="heartbeats" className="gap-1.5">
            <Monitor className="size-4" /> Heartbeat
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <History className="size-4" /> Lịch sử
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Màn hình & trạng thái</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoItem label="Màn hình" value={data.screenName || data.name} />
                <InfoItem label="Loại màn hình" value={data.screenType} />
                <InfoItem label="Địa chỉ" value={data.address} />
                <InfoItem label="Trạng thái" value={statusMeta.name} />
                <InfoItem label="Đã xác thực" value={fmt(data.isAuthenticated)} />
                <InfoItem label="Bố cục hiện tại" value={data.currentLayoutName} />
                <InfoItem label="Mô tả" value={data.description} />
                <InfoItem label="Nhãn" value={data.screenLabel} />
                <InfoItem label="Hướng hiển thị" value={data.orientation} />
                <InfoItem label="Độ phân giải" value={data.screenResolution || data.screenSize} />
                <InfoItem label="Kích thước màn hình" value={data.screenSize} />
                <InfoItem
                  label="Ảnh chụp màn hình mới nhất"
                  value={
                    latestScreenshot?.imageUrl ? (
                      <img
                        src={latestScreenshot.imageUrl}
                        alt="Screenshot"
                        className="mt-1 max-h-40 rounded border"
                      />
                    ) : (
                      "Chưa có"
                    )
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lưu trữ & hiệu năng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoItem label="Dung lượng trống" value={fmt(data.storageFreeMb, " MB")} />
                <InfoItem label="Tổng dung lượng" value={fmt(data.storageTotalMb, " MB")} />
                <InfoItem label="Bộ nhớ rỗng %" value={fmt(data.ramEmptyPercent, "%")} />
                <InfoItem label="Phiên bản" value={data.appVersion} />
                <InfoItem label="Có được hỗ trợ không" value={fmt(data.isSupported)} />
                <InfoItem label="Lệnh cuối cùng" value={data.lastCommandType} />
                <InfoItem label="Thời gian lệnh cuối" value={fmt(data.lastCommandAt)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thiết bị & mạng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoItem label="Tên thiết bị" value={data.name} />
                <InfoItem label="Mã thiết bị" value={data.deviceCode} />
                <InfoItem label="Địa chỉ IP" value={data.ipAddress} />
                <InfoItem label="Địa chỉ MAC" value={data.macAddress} />
                <InfoItem label="Múi giờ" value={data.effectiveTimezone} />
                <InfoItem label="Ngôn ngữ" value={data.language} />
                <InfoItem label="Vĩ độ" value={data.latitude} />
                <InfoItem label="Kinh độ" value={data.longitude} />
                <InfoItem label="Chi nhánh" value={data.branch?.name} />
                <InfoItem label="Đã đăng nhập" value={fmt(data.isLoggedIn)} />
                <InfoItem label="Lần cuối đăng nhập" value={fmt(data.lastLoginAt)} />
                <InfoItem label="Ping gần nhất" value={fmt(data.lastPingAt)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Phần cứng & hệ điều hành</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoItem label="Loại OS" value={data.osType} />
                <InfoItem label="Phiên bản hệ điều hành" value={data.osVersion} />
                <InfoItem label="Bộ SDK hệ điều hành" value={data.osSdk} />
                <InfoItem label="Nhà sản xuất" value={data.manufacturer} />
                <InfoItem label="Thương hiệu" value={data.brand} />
                <InfoItem label="Model" value={data.model} />

                <InfoItem label="Ngoài trời?" value={fmt(data.isOutdoor)} />
                <InfoItem label="ID tuỳ chỉnh" value={data.customId} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cấu hình CMS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoItem label="Mặc định xen kẽ" value={fmt(data.defaultInterleave)} />
                <InfoItem label="Cảnh báo qua email" value={fmt(data.emailAlertsEnabled)} />
                <InfoItem
                  label="Cấu hình màn hình"
                  value={data.screenConfig ? JSON.stringify(data.screenConfig) : "-"}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="screenshots">
          <Card>
            <CardContent className="pt-6">
              {!screenshots?.length ? (
                <p className="text-muted-foreground text-sm">
                  Chưa có ảnh chụp màn hình. Nhấn &quot;Chụp màn hình&quot; để yêu cầu Player gửi
                  ảnh.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {screenshots.map((ss) => (
                    <div key={ss.id} className="space-y-2">
                      <img src={ss.imageUrl} alt="Screenshot" className="w-full rounded border" />
                      <p className="text-xs text-muted-foreground">{fmt(ss.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commands">
          <Card>
            <CardContent className="pt-6">
              {!commands?.length ? (
                <p className="text-muted-foreground text-sm">Chưa có lệnh nào</p>
              ) : (
                <div className="space-y-2">
                  {commands.map((cmd) => (
                    <div
                      key={cmd.id}
                      className="flex items-center justify-between border rounded p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{cmd.commandType}</p>
                        <p className="text-xs text-muted-foreground">{fmt(cmd.createdAt)}</p>
                      </div>
                      <StatusTag value={cmd.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="heartbeats">
          <Card>
            <CardContent className="pt-6">
              {!heartbeats?.length ? (
                <p className="text-muted-foreground text-sm">Chưa có dữ liệu heartbeat</p>
              ) : (
                <div className="space-y-2">
                  {heartbeats.slice(0, 20).map((hb) => (
                    <div
                      key={hb.id}
                      className="grid grid-cols-2 md:grid-cols-4 gap-2 border rounded p-3 text-sm"
                    >
                      <span>CPU: {fmt(hb.cpuUsage, "%")}</span>
                      <span>RAM: {fmt(hb.ramUsage, "%")}</span>
                      <span>Storage: {fmt(hb.storageFreeMb, " MB")}</span>
                      <span className="text-muted-foreground text-xs">{fmt(hb.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <ActionLog
            functionType="DeviceEntity"
            functionId={data.id}
            title={`Lịch sử thao tác: ${data.name}`}
          />
        </TabsContent>
      </Tabs>
    </BaseView>
  );
}
