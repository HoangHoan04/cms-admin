import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { DiscoverDeviceModal } from "@/components/device/DiscoverDeviceModal";
import { PairDeviceModal } from "@/components/device/PairDeviceModal";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import type { DeviceDto, FilterDeviceDto, PaginationDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePaginationDevice, useSendDeviceCommand, useToggleDeviceStatus } from "@/hooks/device";
import { useRouter } from "@/routes/hooks";
import { CheckCircle, Eye, Power, PowerOff, RefreshCw, Scan, Wifi } from "lucide-react";
import { useRef, useState } from "react";

const initFilter: FilterDeviceDto = {
  name: "",
  deviceCode: "",
  branchId: undefined,
  status: undefined,
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate" | "reboot" | "screenshot";

export default function DeviceManagerPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterDeviceDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterDeviceDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<DeviceDto[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingToggle } = useToggleDeviceStatus();
  const { onSendCommand, isLoading: isLoadingCommand } = useSendDeviceCommand();

  const { data, isLoading, refetch, total } = usePaginationDevice(pagination);
  const { data: branchOptions, isLoading: isBranchSelectLoading } = useSelectBoxBranch();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterDeviceDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: DeviceDto, type: ActionType) => {
    setSelectedDevice(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedDevice || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedDevice.id });
        break;
      case "activate":
        await onToggleStatus({ id: selectedDevice.id });
        break;
      case "reboot":
        await onSendCommand({
          deviceId: selectedDevice.id,
          commandType: "REBOOT",
        });
        break;
      case "screenshot":
        await onSendCommand({
          deviceId: selectedDevice.id,
          commandType: "SCREENSHOT",
        });
        break;
    }

    await refetch();
    setSelectedDevice(null);
    setActionType(null);
  };

  const getStatusMeta = (code?: string) =>
    Object.values(enumData.DEVICE_STATUS).find((s) => s.code === code) || {
      code,
      name: code || "Không xác định",
      color: "#808080",
    };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên thiết bị",
      type: "input",
      placeholder: "Nhập tên thiết bị",
      col: 6,
    },
    {
      key: "deviceCode",
      label: "Mã thiết bị",
      type: "input",
      placeholder: "Nhập mã thiết bị",
      col: 6,
    },
    {
      key: "branchId",
      label: "Chi nhánh",
      type: "select",
      placeholder: "Chọn chi nhánh",
      options: branchOptions?.map((item) => ({
        id: item.id,
        name: item.name,
        value: item.id,
      })),
      col: 6,
    },
    {
      key: "status",
      label: "Trạng thái thiết bị",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.DEVICE_STATUS).map((item) => ({
        id: item.code,
        name: item.name,
        value: item.code,
      })),
      col: 6,
    },
    {
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<DeviceDto>[] = [
    {
      field: "name",
      header: "Tên thiết bị",
      width: 200,
      sortable: true,
      frozen: true,
    },
    {
      field: "deviceCode",
      header: "Mã thiết bị",
      width: 200,
      sortable: true,
    },
    {
      field: "branch",
      header: "Chi nhánh",
      width: 200,
      body: (rowData) => rowData.branch?.name || "-",
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      align: "center",
      body: (rowData: DeviceDto) => {
        const meta = getStatusMeta(rowData.status);
        return <StatusTag value={meta.name} color={meta.color} />;
      },
    },
    {
      field: "lastPingAt",
      header: "Ping gần nhất",
      width: 180,
      body: (rowData) =>
        rowData.lastPingAt ? new Date(rowData.lastPingAt).toLocaleString("vi-VN") : "-",
    },
    {
      field: "appVersion",
      header: "Phiên bản app",
      width: 130,
    },
    {
      field: "ipAddress",
      header: "IP",
      width: 130,
      body: (rowData) => rowData.ipAddress || "-",
    },

    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 130,
      align: "center",
      body: (rowData: DeviceDto) => (
        <StatusTag
          severity={rowData.isDeleted ? "danger" : "success"}
          value={
            rowData.isDeleted
              ? enumData.STATUS_ISDELETED_FILTER.INACTIVE.name
              : enumData.STATUS_ISDELETED_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<DeviceDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.DETAIL_DEVICE.path.replace(
            ":id",
            record.id,
          ),
        ),
    },
    {
      key: "reboot",
      icon: <RefreshCw className="size-3.5" />,
      tooltip: "Khởi động lại",
      severity: "warning",
      onClick: (record) => askConfirm(record, "reboot"),
    },
    {
      key: "screenshot",
      icon: <Scan className="size-3.5" />,
      tooltip: "Chụp màn hình",
      severity: "info",
      onClick: (record) => askConfirm(record, "screenshot"),
    },
    {
      key: "deactivate",
      icon: <PowerOff className="size-3.5" />,
      tooltip: "Tắt trạng thái Online",
      severity: "danger",
      visible: (record) =>
        record.status === enumData.DEVICE_STATUS.ONLINE.code && !record.isDeleted,
      onClick: (record) => askConfirm(record, "deactivate"),
    },
    {
      key: "activate",
      icon: <Power className="size-3.5" />,
      tooltip: "Bật trạng thái Online",
      severity: "success",
      visible: (record) =>
        record.status !== enumData.DEVICE_STATUS.ONLINE.code && !record.isDeleted,
      onClick: (record) => askConfirm(record, "activate"),
    },
  ];

  const confirmConfig: Record<ActionType, { title: string; message: string; confirmText: string }> =
    {
      deactivate: {
        title: "Xác nhận chuyển Offline",
        message: "Bạn có chắc chắn muốn chuyển thiết bị sang Offline không?",
        confirmText: "Xác nhận",
      },
      activate: {
        title: "Xác nhận chuyển Online",
        message: "Bạn có chắc chắn muốn chuyển thiết bị sang Online không?",
        confirmText: "Xác nhận",
      },
      reboot: {
        title: "Xác nhận khởi động lại",
        message: "Bạn có chắc chắn muốn khởi động lại thiết bị này không?",
        confirmText: "Khởi động lại",
      },
      screenshot: {
        title: "Xác nhận chụp màn hình",
        message: "Bạn có chắc chắn muốn chụp màn hình thiết bị này không?",
        confirmText: "Chụp màn hình",
      },
    };

  const currentConfirm = actionType ? confirmConfig[actionType] : null;

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<DeviceDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isLoadingToggle || isLoadingCommand || isBranchSelectLoading}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không tìm thấy thiết bị nào"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total: total || 0,
          showTotal: true,
        }}
        onPageChange={handlePageChange}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex gap-2">
              <PairDeviceModal>
                <Button size="sm">
                  <CheckCircle className="mr-2 size-4" />
                  Kết nối thiết bị mới
                </Button>
              </PairDeviceModal>
              <DiscoverDeviceModal>
                <Button size="sm" variant="outline">
                  <Wifi className="mr-2 size-4 text-emerald-500" />
                  Dò tìm thiết bị qua Wi-Fi
                </Button>
              </DiscoverDeviceModal>
            </div>
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || "Bạn có chắc chắn muốn thực hiện hành động này?"}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={actionType === "deactivate" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
