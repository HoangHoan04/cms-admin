import { enumData } from "@/common/enums";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { DeviceDto, FilterDeviceDto, PaginationDto } from "@/dto";
import { useApproveDevice, useDeleteDevice, usePaginationDevice } from "@/hooks/device";
import { Check, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

const initFilter: FilterDeviceDto = {
  status: enumData.DEVICE_STATUS.PENDING_ACTIVATION.code,
  isDeleted: false,
};

export default function DevicePendingPage() {
  const [pagination, setPagination] = useState<PaginationDto<FilterDeviceDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });

  const [selectedDevice, setSelectedDevice] = useState<DeviceDto | null>(null);
  const [actionType, setActionType] = useState<"approve" | "delete" | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { data, isLoading, refetch, total } = usePaginationDevice(pagination);
  const { onApproveDevice, isLoading: isLoadingApprove } = useApproveDevice();
  const { onDeleteDevice, isLoading: isLoadingDelete } = useDeleteDevice();

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: DeviceDto, type: "approve" | "delete") => {
    setSelectedDevice(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedDevice || !actionType) return;

    if (actionType === "approve") {
      await onApproveDevice({ id: selectedDevice.id });
    } else {
      await onDeleteDevice({ id: selectedDevice.id });
    }

    await refetch();
    setSelectedDevice(null);
    setActionType(null);
  };

  const columns: TableColumn<DeviceDto>[] = [
    {
      field: "name",
      header: "Tên thiết bị",
      width: 200,
      frozen: true,
    },
    {
      field: "deviceCode",
      header: "Mã thiết bị",
      width: 200,
    },
    {
      field: "branch",
      header: "Chi nhánh đề xuất",
      width: 200,
      body: (rowData) => rowData.branch?.name || "-",
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      align: "center",
      body: () => <StatusTag value="Chờ duyệt kích hoạt" color="#00FFFF" />,
    },
    {
      field: "osType",
      header: "Hệ điều hành",
      width: 130,
      body: (rowData) => rowData.osType || "-",
    },
    {
      field: "createdAt",
      header: "Ngày đăng ký",
      width: 180,
      body: (rowData) =>
        rowData.createdAt ? new Date(rowData.createdAt).toLocaleString("vi-VN") : "-",
    },
    {
      field: "ipAddress",
      header: "IP đề xuất",
      width: 130,
      body: (rowData) => rowData.ipAddress || "-",
    },
  ];

  const rowActions: RowAction<DeviceDto>[] = [
    {
      key: "approve",
      icon: <Check className="size-3.5" />,
      tooltip: "Phê duyệt kích hoạt",
      severity: "success",
      onClick: (record) => askConfirm(record, "approve"),
    },
    {
      key: "delete",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Từ chối / Xóa",
      severity: "danger",
      onClick: (record) => askConfirm(record, "delete"),
    },
  ];

  return (
    <BaseView>
      <div className="flex items-center gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Thiết bị chờ duyệt</h1>
          <p className="text-sm text-muted-foreground">
            Danh sách thiết bị kết nối mới qua mã pairing cần được duyệt trước khi hoạt động
          </p>
        </div>
      </div>

      <TableCustom<DeviceDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isLoadingApprove || isLoadingDelete}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không có thiết bị nào đang chờ duyệt"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total: total || 0,
          showTotal: true,
        }}
        onPageChange={handlePageChange}
        toolbar={{
          show: true,
          align: "right",
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <ActionConfirm
        ref={confirmRef}
        type={actionType === "approve" ? "success" : "error"}
        title={actionType === "approve" ? "Xác nhận duyệt kích hoạt" : "Xác nhận từ chối thiết bị"}
        message={
          actionType === "approve"
            ? `Bạn có chắc chắn muốn phê duyệt thiết bị "${selectedDevice?.name}" hoạt động trên hệ thống không?`
            : `Bạn có chắc chắn muốn từ chối kết nối và xóa thiết bị "${selectedDevice?.name}" không?`
        }
        confirmText={actionType === "approve" ? "Phê duyệt" : "Từ chối & Xóa"}
        cancelText="Hủy"
        variant={actionType === "delete" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
