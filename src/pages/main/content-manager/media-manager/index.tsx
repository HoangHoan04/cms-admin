import { enumData } from "@/common/enums";
import { formatDurationVi, formatFileSize } from "@/common/helpers";
import { FileTypeBadge } from "@/components/common/FileTypeBadge";
import { MediaCard, MediaThumbnail } from "@/components/device/Media";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { CommonActions } from "@/components/layout/CommonActions";
import { RowActions } from "@/components/layout/RowActions";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PaginationDto } from "@/dto";
import type { FilterMediaDto, MediaDto } from "@/dto/media.dto";
import { usePaginationMedia, useToggleMediaStatus } from "@/hooks/media";
import { CheckCircle, Eye, Grid3X3, LayoutList, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import AddMediaSheet from "./add";
import DetailMediaSheet from "./detail";
import EditMediaSheet from "./edit";

export const initFilter: FilterMediaDto = {
  name: "",
  fileType: undefined,
  isDeleted: undefined,
};

export default function MediaManagerPage() {
  const [filter, setFilter] = useState<FilterMediaDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterMediaDto>>({
    skip: 0,
    take: 12,
    where: initFilter,
  });
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);
  const [confirmMedia, setConfirmMedia] = useState<MediaDto | null>(null);
  const [confirmAction, setConfirmAction] = useState<"activate" | "deactivate">("deactivate");

  const { data, isLoading, refetch, total } = usePaginationMedia(pagination);
  const { onToggleStatus, isLoading: isToggling } = useToggleMediaStatus();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterMediaDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const openAdd = () => {
    setOpenCreate(true);
  };

  const openEdit = (media: MediaDto) => {
    setEditId(media.id);
  };

  const openDetail = (media: MediaDto) => {
    setDetailId(media.id);
  };

  const askToggle = (media: MediaDto) => {
    setConfirmMedia(media);
    setConfirmAction(media.isDeleted ? "activate" : "deactivate");
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!confirmMedia) return;
    await onToggleStatus({
      id: confirmMedia.id,
      isDeleted: confirmAction === "deactivate",
    });
    await refetch();
    setConfirmMedia(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên media",
      type: "input",
      placeholder: "Nhập tên media",
      col: 6,
    },
    {
      key: "fileType",
      label: "Loại file",
      type: "select",
      placeholder: "Chọn loại file",
      options: Object.values(enumData.FILE_TYPE || {}).map((item) => ({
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

  const columns: TableColumn<MediaDto>[] = [
    {
      field: "thumbnail",
      header: "",
      width: 70,
      body: (row) => <MediaThumbnail media={row} className="w-12 h-12" />,
    },
    { field: "name", header: "Tên media", width: 250, sortable: true },
    {
      field: "fileType",
      header: "Loại",
      width: 120,
      body: (row) => <FileTypeBadge fileType={row.fileType} />,
    },
    {
      field: "fileSize",
      header: "Dung lượng",
      width: 120,
      body: (row) => formatFileSize(row.fileSize),
    },
    {
      field: "duration",
      header: "Thời lượng",
      width: 100,
      body: (row) => formatDurationVi(row.duration),
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 130,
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

  const rowActions: RowAction<MediaDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: openDetail,
    },
    {
      key: "edit",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Sửa",
      severity: "warning",
      onClick: openEdit,
    },
    {
      key: "deactivate",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: askToggle,
    },
    {
      key: "activate",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Kích hoạt",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: askToggle,
    },
  ];

  const confirmConfig = {
    deactivate: {
      title: "Xác nhận ngưng hoạt động",
      message: "Bạn có chắc chắn muốn ngưng hoạt động media này?",
      confirmText: "Ngưng hoạt động",
    },
    activate: {
      title: "Xác nhận kích hoạt",
      message: "Bạn có chắc chắn muốn kích hoạt media này?",
      confirmText: "Kích hoạt",
    },
  };

  const currentConfirm = confirmMedia ? confirmConfig[confirmAction] : null;

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <div className="flex items-center justify-between mb-4">
        <RowActions actions={[CommonActions.create(openAdd)]} justify="start" gap="medium" />
        <div className="flex items-center gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
            <TabsList>
              <TabsTrigger value="grid">
                <Grid3X3 className="size-4 mr-1" />
                Grid
              </TabsTrigger>
              <TabsTrigger value="table">
                <LayoutList className="size-4 mr-1" />
                Table
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Làm mới
          </Button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {(data || []).map((media) => (
              <MediaCard
                key={media.id}
                media={media}
                onClick={() => openDetail(media)}
                onToggle={() => askToggle(media)}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
            <span>
              {total || 0} mục · trang {Math.floor(pagination.skip / pagination.take) + 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.skip <= 0}
              onClick={() =>
                handlePageChange(
                  Math.max(1, Math.floor(pagination.skip / pagination.take)),
                  pagination.take,
                )
              }
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.skip + pagination.take >= (total || 0)}
              onClick={() =>
                handlePageChange(Math.floor(pagination.skip / pagination.take) + 2, pagination.take)
              }
            >
              Sau
            </Button>
          </div>
        </div>
      ) : (
        <TableCustom<MediaDto>
          data={data || []}
          columns={columns}
          rowActions={rowActions}
          loading={isLoading || isToggling}
          emptyText="Không tìm thấy tập tin nào"
          pagination={{
            current: Math.floor(pagination.skip / pagination.take) + 1,
            pageSize: pagination.take,
            total: total || 0,
            showTotal: true,
          }}
          onPageChange={handlePageChange}
        />
      )}

      <AddMediaSheet open={openCreate} onClose={() => setOpenCreate(false)} onSuccess={refetch} />

      {editId && (
        <EditMediaSheet
          open={!!editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
          id={editId}
        />
      )}

      {detailId && (
        <DetailMediaSheet open={!!detailId} onClose={() => setDetailId(null)} id={detailId} />
      )}

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || ""}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={confirmAction === "deactivate" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
