import { type DeviceCommandCode, deviceCommands } from "@/components/device/commands";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import { getCommandStatus } from "@/config/status";
import type { DeviceCommandDto } from "@/dto";
import { useDeviceCommands } from "@/hooks/device";
import { SquareTerminal } from "lucide-react";

const columns: TableColumn<DeviceCommandDto>[] = [
  {
    field: "commandType",
    header: "Lệnh",
    width: 200,
    body: (row) => {
      const meta = deviceCommands[row.commandType as DeviceCommandCode];
      const Icon = meta?.icon ?? SquareTerminal;
      return (
        <span className="flex items-center gap-2.5">
          <Icon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate font-medium">{meta?.label ?? row.commandType}</span>
        </span>
      );
    },
  },
  {
    field: "status",
    header: "Trạng thái",
    width: 120,
    body: (row) => {
      const { tone, name } = getCommandStatus(row.status);
      return <StatusTag tone={tone} value={name} />;
    },
  },
  { field: "createdAt", header: "Gửi lúc", width: 150, type: "datetime" },
  { field: "ackedAt", header: "Hoàn tất lúc", width: 150, type: "datetime" },
  {
    field: "failedReason",
    header: "Lý do lỗi",
    width: 260,
    body: (row) => row.failedReason ?? "",
  },
];

export default function DeviceCommandsTable({ deviceId }: { deviceId: string }) {
  const { data = [], isLoading, error, refetch } = useDeviceCommands(deviceId);
  return (
    <TableCustom
      unit="lệnh"
      data={data}
      columns={columns}
      loading={isLoading}
      error={error}
      onRefresh={refetch}
      empty={{ icon: SquareTerminal, title: "Chưa gửi lệnh nào tới màn hình này" }}
    />
  );
}
