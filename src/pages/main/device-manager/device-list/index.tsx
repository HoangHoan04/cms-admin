import { formatTimeAgo } from "@/common/helpers";
import { toOptions } from "@/components/common/OptionList";
import {
  type DeviceCommandCode,
  deviceCommands,
  useDeviceCommand,
} from "@/components/device/commands";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { osIcon } from "@/components/device/osTypes";
import PairDeviceDialog, { type PairMode } from "@/components/device/PairDeviceDialog";
import { devicePaths } from "@/components/device/paths";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type RowAction, type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField, DEVICE_STATUSES, toStatusOptions } from "@/config/status";
import type { DeviceDto, FilterDeviceDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useDeleteDevice, usePaginationDevice } from "@/hooks/device";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import { useTableList } from "@/hooks/table-list";
import { useNow } from "@/hooks/useNow";
import { Eye, MonitorOff, Pencil, Plus, Trash2, Wifi } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const ROW_COMMANDS: DeviceCommandCode[] = ["SCREENSHOT", "SYNC_NOW", "REBOOT"];

export default function DeviceManagerPage() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pairMode, setPairMode] = useState<PairMode | null>(null);
  // Các trang khác mở sẵn hộp thoại này bằng ?pair=1
  const openMode = pairMode ?? (searchParams.has("pair") ? "code" : null);

  const list = useTableList<FilterDeviceDto>({ isDeleted: false }, ["status", "branchId"]);
  const { data, total, isLoading, error, refetch } = usePaginationDevice(list.params);
  const { data: branches } = useSelectBoxBranch();
  const { data: groups } = useSelectBoxDeviceGroup();
  const { onDeleteDevice } = useDeleteDevice();
  const command = useDeviceCommand();
  useNow(10_000);

  const closePair = () => {
    setPairMode(null);
    if (searchParams.has("pair")) {
      searchParams.delete("pair");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const filterFields: FilterField[] = [
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: toStatusOptions(DEVICE_STATUSES),
    },
    { key: "branchId", label: "Chi nhánh", type: "select", options: toOptions(branches) },
    { key: "groupId", label: "Nhóm", type: "select", options: toOptions(groups) },
    { key: "deviceCode", label: "Mã", type: "text", placeholder: "Nhập mã thiết bị" },
    activeFilterField,
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên màn hình" },
  ];

  const columns: TableColumn<DeviceDto>[] = [
    {
      field: "name",
      header: "Màn hình",
      width: 200,
      body: (row) => {
        const Icon = osIcon(row.osType);
        return (
          <span className="flex items-center gap-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium">{row.name}</span>
          </span>
        );
      },
    },
    { field: "deviceCode", header: "Mã thiết bị", width: 130, mono: true },
    { field: "branch", header: "Chi nhánh", width: 120, body: (row) => row.branch?.name },
    {
      field: "deviceGroup",
      header: "Nhóm",
      width: 120,
      hidden: true,
      body: (row) => row.deviceGroup?.name,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 125,
      body: (row) => <DeviceStatusTag status={row.status} />,
    },
    {
      field: "lastPingAt",
      header: "Nhịp gần nhất",
      width: 125,
      body: (row) => formatTimeAgo(row.lastPingAt),
    },
    { field: "appVersion", header: "Phiên bản", width: 90 },
    { field: "ipAddress", header: "Địa chỉ IP", width: 125, mono: true },
  ];

  const isLive = (row: DeviceDto) => !row.isDeleted && row.status !== "PENDING_ACTIVATION";

  const rowActions: RowAction<DeviceDto>[] = [
    {
      key: "view",
      label: "Xem chi tiết",
      icon: Eye,
      onClick: (row) => navigate(devicePaths.detail(row.id)),
    },
    {
      key: "edit",
      label: "Chỉnh sửa",
      icon: Pencil,
      visible: (row) => !row.isDeleted,
      onClick: (row) => navigate(devicePaths.edit(row.id)),
    },
    ...ROW_COMMANDS.map((code) => ({
      key: code,
      label: deviceCommands[code].label,
      icon: deviceCommands[code].icon,
      visible: isLive,
      onClick: (row: DeviceDto) => command.run(code, [row]),
    })),
    {
      key: "delete",
      label: "Gỡ thiết bị",
      icon: Trash2,
      destructive: true,
      visible: (row) => !row.isDeleted,
      onClick: (row) =>
        confirm({
          title: `Gỡ màn hình ${row.name}?`,
          message: "Màn hình ngừng nhận nội dung. Muốn dùng lại thì phải kết nối từ đầu.",
          confirmText: "Gỡ thiết bị",
          destructive: true,
          onConfirm: () => onDeleteDevice({ id: row.id }),
        }),
    },
  ];

  return (
    <BaseView
      actions={
        <>
          <Button variant="outline" onClick={() => setPairMode("discover")}>
            <Wifi />
            Dò trong mạng
          </Button>
          <Button onClick={() => setPairMode("code")}>
            <Plus />
            Kết nối thiết bị
          </Button>
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="device"
        unit="màn hình"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => navigate(devicePaths.detail(row.id))}
        rowActions={rowActions}
        bulkActions={ROW_COMMANDS.map((code) => ({
          key: code,
          label: deviceCommands[code].label,
          icon: deviceCommands[code].icon,
          onClick: (rows: DeviceDto[]) => {
            const live = rows.filter(isLive);
            if (live.length) command.run(code, live);
          },
        }))}
        empty={{
          icon: MonitorOff,
          description: "Mở Ledio trên thiết bị phát rồi nhập mã đang hiện để kết nối.",
          action: <Button onClick={() => setPairMode("code")}>Kết nối thiết bị</Button>,
        }}
      />
      {openMode && (
        <PairDeviceDialog mode={openMode} onModeChange={setPairMode} onClose={closePair} />
      )}
    </BaseView>
  );
}
