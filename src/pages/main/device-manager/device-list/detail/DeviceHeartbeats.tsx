import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import type { DeviceHeartbeatDto } from "@/dto";
import { useDeviceHeartbeats } from "@/hooks/device";
import { HeartPulse } from "lucide-react";

const withUnit = (value: number | undefined, unit: string) =>
  value === undefined || value === null ? "Chưa có" : `${Math.round(Number(value))}${unit}`;

const columns: TableColumn<DeviceHeartbeatDto>[] = [
  { field: "createdAt", header: "Thời điểm", width: 160, type: "datetime" },
  { field: "cpuUsage", header: "CPU", width: 90, body: (row) => withUnit(row.cpuUsage, "%") },
  { field: "ramUsage", header: "RAM", width: 90, body: (row) => withUnit(row.ramUsage, "%") },
  {
    field: "temperature",
    header: "Nhiệt độ",
    width: 100,
    body: (row) => withUnit(row.temperature, "°C"),
  },
  {
    field: "storageFreeMb",
    header: "Bộ nhớ trống",
    width: 120,
    body: (row) => withUnit(row.storageFreeMb && row.storageFreeMb / 1024, " GB"),
  },
  { field: "networkType", header: "Kết nối mạng", width: 120 },
  { field: "appVersion", header: "Phiên bản", width: 100 },
];

/** Các lần thiết bị báo về máy chủ gần đây nhất */
export default function DeviceHeartbeats({ deviceId }: { deviceId: string }) {
  const { data = [], isLoading, error, refetch } = useDeviceHeartbeats(deviceId);
  return (
    <TableCustom
      unit="lần báo về"
      data={data}
      columns={columns}
      loading={isLoading}
      error={error}
      onRefresh={refetch}
      empty={{ icon: HeartPulse, title: "Thiết bị chưa báo về lần nào" }}
    />
  );
}
