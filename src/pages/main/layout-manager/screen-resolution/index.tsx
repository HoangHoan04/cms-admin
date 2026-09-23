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
import { Badge } from "@/components/ui/badge";
import { StatusTag } from "@/components/ui/status-tag";
import type { PaginationDto } from "@/dto";
import type { FilterScreenResolutionDto, ScreenResolutionDto } from "@/dto/screen-resolution.dto";
import {
  usePaginationScreenResolution,
  useToggleScreenResolutionStatus,
} from "@/hooks/screen-resolution";
import { CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import AddScreenResolutionSheet from "./add";
import DetailScreenResolutionSheet from "./detail";
import EditScreenResolutionSheet from "./edit";

const initFilter: FilterScreenResolutionDto = {
  value: "",
  label: "",
  orientation: undefined,
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function ScreenResolutionManagerPage() {
  const [filter, setFilter] = useState<FilterScreenResolutionDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterScreenResolutionDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<ScreenResolutionDto[]>([]);
  const [selectedItem, setSelectedItem] = useState<ScreenResolutionDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleScreenResolutionStatus();

  const { data, isLoading, refetch, total } = usePaginationScreenResolution(pagination);

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterScreenResolutionDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: ScreenResolutionDto, type: ActionType) => {
    setSelectedItem(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedItem || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedItem.id, isDeleted: true });
        break;
      case "activate":
        await onToggleStatus({ id: selectedItem.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedItem(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "value",
      label: "Giá trị",
      type: "input",
      placeholder: "VD: 1920x1080",
      col: 6,
    },
    {
      key: "label",
      label: "Tên hiển thị",
      type: "input",
      placeholder: "Nhập tên độ phân giải",
      col: 6,
    },
    {
      key: "orientation",
      label: "Chiều hiển thị",
      type: "select",
      placeholder: "Chọn chiều",
      options: Object.values(enumData.ORIENTATIONS || {}).map((item) => ({
        label: item.name,
        value: item.value,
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

  const columns: TableColumn<ScreenResolutionDto>[] = [
    {
      field: "value",
      header: "Giá trị",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "label",
      header: "Tên hiển thị",
      width: 300,
      sortable: true,
    },
    {
      field: "width",
      header: "Rộng (px)",
      width: 120,
      sortable: true,
    },
    {
      field: "height",
      header: "Cao (px)",
      width: 120,
      sortable: true,
    },
    {
      field: "orientation",
      header: "Chiều hiển thị",
      width: 150,
      body: (rowData: ScreenResolutionDto) => (
        <Badge
          variant="outline"
          className={`capitalize ${enumData.ORIENTATIONS[rowData.orientation as keyof typeof enumData.ORIENTATIONS]?.color || ""}`}
        >
          {enumData.ORIENTATIONS[rowData.orientation as keyof typeof enumData.ORIENTATIONS]?.name ||
            rowData.orientation}
        </Badge>
      ),
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: ScreenResolutionDto) => (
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

  const rowActions: RowAction<ScreenResolutionDto>[] = [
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
        message: "Bạn có chắc chắn muốn ngưng hoạt động độ phân giải này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt độ phân giải này không?",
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

      <TableCustom<ScreenResolutionDto>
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
        emptyText="Không tìm thấy độ phân giải nào"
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

      <AddScreenResolutionSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={refetch}
      />

      {editId && (
        <EditScreenResolutionSheet
          open={!!editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
          id={editId}
        />
      )}

      {detailId && (
        <DetailScreenResolutionSheet
          open={!!detailId}
          onClose={() => setDetailId(null)}
          id={detailId}
        />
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
