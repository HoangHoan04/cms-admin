import { osName } from "@/components/device/osTypes";
import PairDeviceDialog, { type PairMode } from "@/components/device/PairDeviceDialog";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import type { DeviceDto, FilterDeviceDto } from "@/dto";
import { useApproveDevice, useDeleteDevice, usePaginationDevice } from "@/hooks/device";
import { useTableList } from "@/hooks/table-list";
import { Check, CheckCheck, CircleCheck, Plus, X } from "lucide-react";
import { useState } from "react";

const columns: TableColumn<DeviceDto>[] = [
  {
    field: "name",
    header: "Thiết bị",
    width: 200,
    body: (row) => <span className="font-medium">{row.name}</span>,
  },
  { field: "deviceCode", header: "Mã thiết bị", width: 140, mono: true },
  { field: "branch", header: "Chi nhánh", width: 140, body: (row) => row.branch?.name },
  {
    field: "osType",
    header: "Hệ điều hành",
    width: 130,
    body: (row) => [osName(row.osType), row.osVersion].filter(Boolean).join(" "),
  },
  { field: "ipAddress", header: "Địa chỉ IP", width: 130, mono: true },
  { field: "createdAt", header: "Đăng ký lúc", width: 140, type: "datetime" },
];

export default function DevicePendingPage() {
  const confirm = useConfirm();
  const list = useTableList<FilterDeviceDto>({ status: "PENDING_ACTIVATION", isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationDevice(list.params);
  const { onApproveDevice } = useApproveDevice();
  const { onDeleteDevice } = useDeleteDevice();
  const [pairMode, setPairMode] = useState<PairMode | null>(null);

  const approveAll = () =>
    confirm({
      title: `Duyệt cả ${data.length} thiết bị đang hiện?`,
      message: "Các thiết bị này bắt đầu nhận lịch phát ngay sau khi duyệt.",
      confirmText: "Duyệt tất cả",
      onConfirm: async () => {
        for (const device of data) await onApproveDevice({ id: device.id });
      },
    });

  return (
    <BaseView
      actions={
        <>
          {data.length > 1 && (
            <Button variant="outline" onClick={approveAll}>
              <CheckCheck />
              Duyệt tất cả
            </Button>
          )}
          <Button onClick={() => setPairMode("code")}>
            <Plus />
            Kết nối thiết bị
          </Button>
        </>
      }
    >
      <p className="shrink-0 border-b border-border px-5 py-3 text-muted-foreground">
        Thiết bị đã nhập mã thành công và đang chờ xác nhận trước khi được phát nội dung.
      </p>
      <TableCustom
        unit="thiết bị chờ duyệt"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        rowActionsWidth={190}
        rowActions={[
          {
            key: "reject",
            label: "Từ chối",
            icon: X,
            primary: "ghost",
            onClick: (row) =>
              confirm({
                title: `Từ chối thiết bị ${row.name}?`,
                message: "Thiết bị bị gỡ khỏi hệ thống. Muốn dùng thì phải kết nối lại từ đầu.",
                confirmText: "Từ chối",
                destructive: true,
                onConfirm: () => onDeleteDevice({ id: row.id }),
              }),
          },
          {
            key: "approve",
            label: "Duyệt",
            icon: Check,
            primary: true,
            onClick: (row) => void onApproveDevice({ id: row.id }).catch(() => undefined),
          },
        ]}
        empty={{
          icon: CircleCheck,
          title: "Không có thiết bị nào chờ duyệt",
          description: "Thiết bị mới kết nối sẽ hiện ở đây để bạn xác nhận.",
        }}
      />
      {pairMode && (
        <PairDeviceDialog
          mode={pairMode}
          onModeChange={setPairMode}
          onClose={() => setPairMode(null)}
        />
      )}
    </BaseView>
  );
}
