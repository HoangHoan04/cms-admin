import { enumData } from "@/common/enums";
import { formatTime } from "@/common/helpers/formatHelper";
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
import type { FilterTimeSlotDto, TimeSlotDto } from "@/dto/time-slot.dto";
import { usePaginationTimeSlot, useToggleTimeSlotStatus } from "@/hooks/time-slot";
import { CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import AddTimeSlotSheet from "./add";
import DetailTimeSlotSheet from "./detail";
import EditTimeSlotSheet from "./edit";

const initFilter: FilterTimeSlotDto = {
  name: "",
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function TimeSlotManagerPage() {
  const [filter, setFilter] = useState<FilterTimeSlotDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterTimeSlotDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedItem, setSelectedItem] = useState<TimeSlotDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);
  const { onToggleStatus, isLoading: isToggling } = useToggleTimeSlotStatus();
  const { data, isLoading, refetch, total } = usePaginationTimeSlot(pagination);

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const askConfirm = (record: TimeSlotDto, type: ActionType) => {
    setSelectedItem(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedItem || !actionType) return;
    await onToggleStatus({ id: selectedItem.id });
    await refetch();
    setSelectedItem(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên khung giờ",
      type: "input",
      placeholder: "Nhập tên khung giờ",
      col: 12,
    },
    {
      key: "isDeleted",
      label: "Trạng thái",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 12,
    },
  ];

  const columns: TableColumn<TimeSlotDto>[] = [
    {
      field: "name",
      header: "Tên khung giờ",
      width: 220,
      sortable: true,
      frozen: true,
    },
    {
      field: "startTime",
      header: "Bắt đầu",
      width: 120,
      body: (row) => formatTime(row.startTime, "HH:mm"),
    },
    {
      field: "endTime",
      header: "Kết thúc",
      width: 120,
      body: (row) => formatTime(row.endTime, "HH:mm"),
    },
    {
      field: "description",
      header: "Mô tả",
      width: 260,
      body: (row) => row.description || "—",
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 140,
      align: "center",
      body: (row) => (
        <StatusTag
          severity={row.isDeleted ? "danger" : "success"}
          value={
            row.isDeleted
              ? enumData.STATUS_ISDELETED_FILTER.INACTIVE.name
              : enumData.STATUS_ISDELETED_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<TimeSlotDto>[] = [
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

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(f) => setFilter(f as FilterTimeSlotDto)}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<TimeSlotDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isToggling}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Không tìm thấy khung giờ phát nào"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total: total || 0,
          showTotal: true,
        }}
        onPageChange={(page, pageSize) =>
          setPagination((prev) => ({
            ...prev,
            skip: (page - 1) * pageSize,
            take: pageSize,
          }))
        }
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

      <AddTimeSlotSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={refetch}
      />

      {editId && (
        <EditTimeSlotSheet
          open={!!editId}
          id={editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
        />
      )}

      {detailId && (
        <DetailTimeSlotSheet open={!!detailId} id={detailId} onClose={() => setDetailId(null)} />
      )}

      <ActionConfirm
        ref={confirmRef}
        title={actionType === "deactivate" ? "Ngưng hoạt động khung giờ" : "Kích hoạt khung giờ"}
        message="Bạn có chắc chắn muốn thực hiện hành động này?"
        confirmText="Xác nhận"
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
