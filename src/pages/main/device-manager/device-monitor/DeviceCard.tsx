import { ROUTES } from "@/common/constants";
import { formatDateTime, formatTimeAgo } from "@/common/helpers";
import {
  type DeviceCommandCode,
  deviceCommands,
  useDeviceCommand,
} from "@/components/device/commands";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { osName } from "@/components/device/osTypes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DeviceDto } from "@/dto";
import { cn } from "@/lib/utils";
import { Camera, CircleAlert, MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";

const detailPath = ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.DETAIL_DEVICE.path;
const quickCommands: DeviceCommandCode[] = [
  "SCREENSHOT",
  "SYNC_NOW",
  "REBOOT",
  "POWER_OFF",
  "POWER_ON",
];

/** Lý do nội dung trên thẻ không còn là hình đang phát */
const problems: Record<string, string> = {
  ERROR: "Player gặp sự cố",
  OFFLINE: "Mất kết nối",
  MAINTENANCE: "Đang bảo trì",
  PENDING_ACTIVATION: "Chờ kích hoạt",
};

export default function DeviceCard({ device }: { device: DeviceDto }) {
  const { run } = useDeviceCommand();
  const shot = device.latestScreenshot;
  const problem = problems[device.status];

  return (
    <article className="group relative overflow-hidden rounded-lg border border-border bg-background hover:border-line-strong">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {shot ? (
          <img
            src={shot.imageUrl}
            alt={`Ảnh chụp ${device.name}`}
            title={`Chụp lúc ${formatDateTime(shot.createdAt)}`}
            loading="lazy"
            className={cn("size-full object-cover", problem && "opacity-60 grayscale")}
          />
        ) : (
          <span className="grid size-full place-content-center justify-items-center gap-1.5 text-xs text-muted-foreground">
            <Camera className="size-5" />
            Chưa có ảnh chụp
          </span>
        )}
        {problem && shot && (
          <span className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-1.5 rounded-sm bg-background px-2 py-1 text-xs font-medium whitespace-nowrap">
            <CircleAlert className={cn("size-3.5", device.status === "ERROR" && "text-bad")} />
            {problem}
          </span>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={`Lệnh cho ${device.name}`}
            className="absolute top-2 right-2 z-10 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {quickCommands.map((code) => {
            const { label, icon: Icon, destructive } = deviceCommands[code];
            return (
              <DropdownMenuItem
                key={code}
                variant={destructive ? "destructive" : "default"}
                onSelect={() => run(code, [device])}
              >
                <Icon />
                {label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex flex-col gap-1 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            to={detailPath.replace(":id", device.id)}
            className="truncate font-semibold after:absolute after:inset-0"
          >
            {device.name}
          </Link>
          <DeviceStatusTag status={device.status} />
        </div>
        <div className="flex justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">
            {[device.branch?.name, osName(device.osType)].filter(Boolean).join(", ")}
          </span>
          <span className="shrink-0">{formatTimeAgo(device.lastPingAt)}</span>
        </div>
      </div>
    </article>
  );
}
