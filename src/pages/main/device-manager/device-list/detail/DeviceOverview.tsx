import { enumData, type OrientationType } from "@/common/enums";
import { formatDateTime, formatTimeAgo } from "@/common/helpers";
import { InfoList } from "@/components/common/InfoList";
import {
  deviceCommands,
  type DeviceCommandCode,
  useDeviceCommand,
} from "@/components/device/commands";
import { osName } from "@/components/device/osTypes";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import { DayTrack } from "@/components/schedule/DayTrack";
import { HourScale } from "@/components/schedule/HourScale";
import { toScheduleRows } from "@/components/schedule/scheduleRows";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusTag } from "@/components/ui/status-tag";
import { getCommandStatus } from "@/config/status";
import type { DeviceDto, PlaylistTargetDto, RemoteScreenshotDto } from "@/dto";
import { useDeviceCommands, useDeviceHeartbeats, useDeviceScreenshots } from "@/hooks/device";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { Camera, MonitorOff, SquareTerminal } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";

const DATE_TIME = "DD/MM/YYYY HH:mm";
const RECENT_COMMANDS = 5;
const THUMBNAILS = 6;

export default function DeviceOverview({
  device,
  targets,
}: {
  device: DeviceDto;
  targets: PlaylistTargetDto[];
}) {
  const navigate = useNavigate();
  const now = dayjs(useNow());
  const blocks = toScheduleRows(targets, now, now, (t) =>
    navigate(playlistPaths.schedule(t.playlistId)),
  ).flatMap((row) => row.blocks);

  return (
    <div className="flex flex-1 max-lg:flex-col">
      <div className="flex min-w-0 flex-1 flex-col gap-6 p-5">
        <Screenshots device={device} />

        <Section title="Lịch hôm nay">
          {blocks.length ? (
            <HourScale>
              <DayTrack blocks={blocks} />
            </HourScale>
          ) : (
            <Empty>Hôm nay màn hình này chưa có lịch phát nào.</Empty>
          )}
        </Section>

        <div className="grid gap-6 xl:grid-cols-2">
          <Section title="Lệnh gần đây">
            <RecentCommands deviceId={device.id} />
          </Section>
          <Section title="Hiệu năng hiện tại">
            <Performance deviceId={device.id} />
          </Section>
        </div>
      </div>

      <aside className="flex shrink-0 flex-col gap-5 border-border p-5 max-lg:border-t lg:w-[320px] lg:border-l">
        <InfoList
          title="Thiết bị và mạng"
          items={[
            { label: "Mã thiết bị", value: device.deviceCode, mono: true },
            { label: "ID tuỳ chỉnh", value: device.customId },
            { label: "Chi nhánh", value: device.branch?.name },
            { label: "Nhóm", value: device.deviceGroup?.name },
            { label: "Địa chỉ IP", value: device.ipAddress, mono: true },
            {
              label: "Nhịp gần nhất",
              value: device.lastPingAt && formatTimeAgo(device.lastPingAt),
            },
            {
              label: "Đăng nhập cuối",
              value: device.lastLoginAt && formatDateTime(device.lastLoginAt, DATE_TIME),
            },
            { label: "Mô tả", value: device.description },
          ]}
        />
        <InfoList
          title="Màn hình"
          items={[
            { label: "Loại", value: device.screenType },
            {
              label: "Độ phân giải",
              value:
                device.screenWidth && device.screenHeight
                  ? `${device.screenWidth} × ${device.screenHeight}`
                  : (device.screenResolutions?.label as string | undefined),
            },
            {
              label: "Hướng",
              value: enumData.ORIENTATIONS[device.orientation as OrientationType]?.name,
            },
            { label: "Bố cục đang phát", value: device.currentLayoutName },
            { label: "Ngoài trời", value: device.isOutdoor ? "Có" : "Không" },
          ]}
        />
        <InfoList
          title="Phần cứng và ứng dụng"
          items={[
            {
              label: "Hệ điều hành",
              value: [
                osName(device.osType),
                device.osVersion,
                device.osSdk && `SDK ${device.osSdk}`,
              ]
                .filter(Boolean)
                .join(" "),
            },
            {
              label: "Hãng, model",
              value: [device.manufacturer ?? device.brand, device.model].filter(Boolean).join(" "),
            },
            { label: "Phiên bản", value: device.appVersion },
            { label: "Phát xen kẽ", value: device.defaultInterleave ? "Có" : "Không" },
            {
              label: "Cảnh báo email",
              value: device.emailAlertsEnabled ? (device.alertEmails?.join(", ") ?? "Bật") : "Tắt",
            },
          ]}
        />
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-2.5 font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>;
}

function Screenshots({ device }: { device: DeviceDto }) {
  const command = useDeviceCommand();
  const { data } = useDeviceScreenshots(device.id);
  const [picked, setPicked] = useState<RemoteScreenshotDto | null>(null);
  const shots = data ?? [];
  const current = picked ?? shots[0] ?? device.latestScreenshot;

  return (
    <div>
      {current?.imageUrl ? (
        <img
          src={current.imageUrl}
          alt={`Ảnh chụp màn hình ${device.name}`}
          className="max-h-[440px] max-w-full rounded-lg border border-border bg-[#0b0d11] object-contain"
        />
      ) : (
        <div className="grid aspect-video w-full max-w-[640px] place-items-center content-center gap-2 rounded-lg bg-muted text-muted-foreground">
          <MonitorOff className="size-7" strokeWidth={1.5} />
          Chưa có ảnh chụp màn hình
        </div>
      )}
      <div className="mt-2 flex items-center gap-3 text-muted-foreground">
        {current && <span>Ảnh chụp {formatDateTime(current.createdAt, DATE_TIME)}</span>}
        {!device.isDeleted && (
          <Button
            variant="link"
            size="sm"
            className="px-0"
            disabled={command.isLoading}
            onClick={() => {
              setPicked(null);
              command.run("SCREENSHOT", [device]);
            }}
          >
            <Camera />
            {current ? "Chụp lại" : "Chụp ngay"}
          </Button>
        )}
      </div>
      {shots.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto p-px">
          {shots.slice(0, THUMBNAILS).map((shot) => (
            <button
              key={shot.id}
              type="button"
              aria-label={`Ảnh lúc ${formatDateTime(shot.createdAt, DATE_TIME)}`}
              aria-pressed={shot.id === current?.id}
              onClick={() => setPicked(shot)}
              className={cn(
                "shrink-0 overflow-hidden rounded-md border",
                shot.id === current?.id ? "border-primary ring-1 ring-primary" : "border-border",
              )}
            >
              <img src={shot.imageUrl} alt="" className="h-12 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RecentCommands({ deviceId }: { deviceId: string }) {
  const { data = [] } = useDeviceCommands(deviceId);
  if (!data.length) return <Empty>Chưa gửi lệnh nào.</Empty>;
  return (
    <ul className="divide-y divide-border">
      {data.slice(0, RECENT_COMMANDS).map((c) => {
        const meta = deviceCommands[c.commandType as DeviceCommandCode];
        const Icon = meta?.icon ?? SquareTerminal;
        const status = getCommandStatus(c.status);
        return (
          <li key={c.id} className="flex h-10 items-center gap-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{meta?.label ?? c.commandType}</span>
            <StatusTag tone={status.tone} value={status.name} />
            <span className="w-24 text-right text-xs text-muted-foreground">
              {formatTimeAgo(c.createdAt)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Performance({ deviceId }: { deviceId: string }) {
  const { data } = useDeviceHeartbeats(deviceId);
  const latest = data?.[0];
  if (!latest) return <Empty>Thiết bị chưa gửi số liệu nào.</Empty>;

  const bars = [
    { label: "CPU", value: latest.cpuUsage, unit: "%", warnAt: 85 },
    { label: "RAM", value: latest.ramUsage, unit: "%", warnAt: 90 },
    { label: "Nhiệt độ", value: latest.temperature, unit: "°C", warnAt: 75 },
  ].filter((b) => b.value !== null && b.value !== undefined);

  return (
    <div className="flex flex-col gap-3">
      {bars.map(({ label, value, unit, warnAt }) => {
        const number = Number(value);
        const high = number >= warnAt;
        return (
          <div key={label}>
            <p className="mb-1.5 flex justify-between">
              <span className="text-ink-2">{label}</span>
              <span className={cn("font-medium tabular-nums", high && "text-bad")}>
                {Math.round(number)}
                {unit}
                {high && ", đang cao"}
              </span>
            </p>
            <Progress
              value={number}
              aria-label={label}
              className="h-1"
              indicatorClassName={high ? "bg-dot-bad" : undefined}
            />
          </div>
        );
      })}
      {latest.storageFreeMb !== undefined && latest.storageFreeMb !== null && (
        <p className="flex justify-between">
          <span className="text-ink-2">Bộ nhớ trống</span>
          <span className="font-medium tabular-nums">
            {(Number(latest.storageFreeMb) / 1024).toLocaleString("vi-VN", {
              maximumFractionDigits: 1,
            })}{" "}
            GB
          </span>
        </p>
      )}
      <p className="text-xs text-muted-foreground">Số liệu gửi {formatTimeAgo(latest.createdAt)}</p>
    </div>
  );
}
