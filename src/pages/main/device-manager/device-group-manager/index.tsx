import { enumData } from "@/common/enums";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { PaginationDto } from "@/dto";
import type { DeviceGroupDto, FilterDeviceGroupDto } from "@/dto/device-group.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePaginationDeviceGroup, useToggleDeviceGroupStatus } from "@/hooks/device-group";
import { CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import AddDeviceGroupSheet from "./add";
import DetailDeviceGroupSheet from "./detail";
import EditDeviceGroupSheet from "./edit";

const initFilter: FilterDeviceGroupDto = {
  name: "",
  branchId: undefined,
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function DeviceGroupManagerPage() {
  const [filter, setFilter] = useState<FilterDeviceGroupDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterDeviceGroupDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<DeviceGroupDto[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<DeviceGroupDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleDeviceGroupStatus();

  const { data, isLoading, refetch, total } = usePaginationDeviceGroup(pagination);
  const { data: branchOptions } = useSelectBoxBranch();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterDeviceGroupDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: DeviceGroupDto, type: ActionType) => {
    setSelectedGroup(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedGroup || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedGroup.id, isDeleted: true });
        break;
      case "activate":
        await onToggleStatus({ id: selectedGroup.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedGroup(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên nhóm",
      type: "input",
      placeholder: "Nhập tên nhóm thiết bị",
      col: 8,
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
      col: 8,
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
      col: 8,
    },
  ];

  const columns: TableColumn<DeviceGroupDto>[] = [
    {
      field: "name",
      header: "Tên nhóm",
      width: 200,
      sortable: true,
      frozen: true,
    },
    {
      field: "description",
      header: "Mô tả",
      width: 300,
      sortable: true,
    },
    {
      field: "branch",
      header: "Chi nhánh",
      width: 200,
      body: (rowData: DeviceGroupDto) => rowData.branch?.name || "N/A",
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: DeviceGroupDto) => (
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

  const rowActions: RowAction<DeviceGroupDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) => setDetailId(record.id),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      onClick: (record) => setEditId(record.id),
    },
    {
      key: "deactivate",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: (record) => askConfirm(record, "deactivate"),
    },
    {
      key: "activate",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Kích hoạt",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: (record) => askConfirm(record, "activate"),
    },
  ];

  const confirmConfig: Record<ActionType, { title: string; message: string; confirmText: string }> =
    {
      deactivate: {
        title: "Xác nhận ngưng hoạt động",
        message: "Bạn có chắc chắn muốn ngưng hoạt động nhóm thiết bị này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt nhóm thiết bị này không?",
        confirmText: "Kích hoạt",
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

      <TableCustom<DeviceGroupDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isLoadingIsDeleted}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không tìm thấy nhóm thiết bị nào"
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
            <RowActions
              actions={[CommonActions.create(() => setOpenCreate(true))]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <AddDeviceGroupSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={refetch}
      />

      {editId && (
        <EditDeviceGroupSheet
          open={!!editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
          id={editId}
        />
      )}

      {detailId && (
        <DetailDeviceGroupSheet open={!!detailId} onClose={() => setDetailId(null)} id={detailId} />
      )}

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
