import { EmptyState } from "@/components/common/EmptyState";
import {
  type DeviceCommandCode,
  deviceCommands,
  useDeviceCommand,
} from "@/components/device/commands";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { devicePaths } from "@/components/device/paths";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import TargetTable from "@/components/schedule/TargetTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DeviceDto, PlaylistTargetDto } from "@/dto";
import { useDeviceDetail } from "@/hooks/device";
import { useAllPlaylistTargets } from "@/hooks/overview";
import { MonitorOff, MoreHorizontal, Pencil } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DeviceCommandsTable from "./DeviceCommandsTable";
import DeviceHeartbeats from "./DeviceHeartbeats";
import DeviceOverview from "./DeviceOverview";

const MENU_COMMANDS: DeviceCommandCode[] = [
  "SYNC_NOW",
  "CLEAR_CACHE",
  "UPDATE_APP",
  "POWER_ON",
  "POWER_OFF",
];

/** Lịch áp dụng cho màn hình này, dù đặt riêng, theo nhóm, theo chi nhánh hay cho tất cả */
const appliesTo = (target: PlaylistTargetDto, device: DeviceDto) =>
  target.targetType === "ALL" ||
  target.deviceId === device.id ||
  (!!target.branchId && target.branchId === device.branchId) ||
  (!!target.deviceGroupId && target.deviceGroupId === device.groupId);

export default function DeviceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: device, isLoading } = useDeviceDetail(id);
  const targets = useAllPlaylistTargets();

  if (isLoading) return <BaseView isLoading />;
  if (!device) {
    return (
      <BaseView>
        <EmptyState icon={MonitorOff} title="Không tìm thấy màn hình này">
          <Button variant="outline" asChild>
            <Link to={devicePaths.list}>Về danh sách</Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }

  const deviceTargets = targets.data.filter((t) => appliesTo(t, device));

  return (
    <BaseView
      title={device.name}
      className="flex flex-col"
      meta={<DeviceStatusTag status={device.status} />}
      actions={!device.isDeleted && <HeaderButtons device={device} />}
      tabs={[
        {
          key: "overview",
          title: "Tổng quan",
          content: <DeviceOverview device={device} targets={deviceTargets} />,
        },
        {
          key: "schedule",
          title: "Lịch phát",
          content: (
            <TargetTable
              showPlaylist
              data={deviceTargets}
              loading={targets.isLoading}
              error={targets.error}
              onRowClick={(row) => navigate(playlistPaths.schedule(row.playlistId))}
            />
          ),
        },
        {
          key: "commands",
          title: "Lệnh đã gửi",
          content: <DeviceCommandsTable deviceId={device.id} />,
        },
        {
          key: "heartbeats",
          title: "Nhịp thiết bị",
          content: <DeviceHeartbeats deviceId={device.id} />,
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: (
            <div className="w-full max-w-3xl p-5">
              <ActionLog functionType="DeviceEntity" functionId={device.id} />
            </div>
          ),
        },
      ]}
    />
  );
}

function HeaderButtons({ device }: { device: DeviceDto }) {
  const command = useDeviceCommand();
  const button = (code: DeviceCommandCode) => {
    const { label, icon: Icon } = deviceCommands[code];
    return (
      <Button
        variant="outline"
        disabled={command.isLoading}
        className="max-md:hidden"
        onClick={() => command.run(code, [device])}
      >
        <Icon />
        {label}
      </Button>
    );
  };
  const menuItem = (code: DeviceCommandCode, className?: string) => {
    const { label, icon: Icon, destructive } = deviceCommands[code];
    return (
      <DropdownMenuItem
        key={code}
        className={className}
        variant={destructive ? "destructive" : "default"}
        onSelect={() => command.run(code, [device])}
      >
        <Icon />
        {label}
      </DropdownMenuItem>
    );
  };

  return (
    <>
      {button("SCREENSHOT")}
      {button("REBOOT")}
      <Button variant="outline" asChild>
        <Link to={devicePaths.edit(device.id)}>
          <Pencil />
          Sửa
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Lệnh khác">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {menuItem("SCREENSHOT", "md:hidden")}
          {menuItem("REBOOT", "md:hidden")}
          {MENU_COMMANDS.map((code) => menuItem(code))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
