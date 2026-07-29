import { formatDateTime } from "@/common/helpers/formatHelper";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type RowAction, type TableColumn } from "@/components/layout/TableCustom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { PaginationDto } from "@/dto";
import type {
  EmergencyBroadcastDto,
  FilterEmergencyBroadcastDto,
} from "@/dto/emergency-broadcast.dto";
import {
  useDeleteEmergencyBroadcast,
  usePaginationEmergencyBroadcast,
  useToggleEmergencyBroadcastStatus,
} from "@/hooks/emergency-broadcast";
import { AlertTriangle, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import AddEmergencySheet from "./components/AddEmergencySheet";

const initFilter: FilterEmergencyBroadcastDto = {
  search: "",
  isActive: undefined,
};

export default function EmergencyManagerPage() {
  const [filter, setFilter] = useState<FilterEmergencyBroadcastDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterEmergencyBroadcastDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });

  const [selectedItem, setSelectedItem] = useState<EmergencyBroadcastDto | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editItem, setEditItem] = useState<EmergencyBroadcastDto | undefined>(undefined);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { data, isLoading, refetch, total } = usePaginationEmergencyBroadcast(pagination);
  const { onToggleStatus, isLoading: isToggling } = useToggleEmergencyBroadcastStatus();
  const { onDelete, isLoading: isDeleting } = useDeleteEmergencyBroadcast();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterEmergencyBroadcastDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const filterFields: FilterField[] = [
    {
      key: "search",
      label: "Nội dung cảnh báo",
      type: "input",
      placeholder: "Nhập nội dung cảnh báo để tìm...",
      col: 6,
    },
    {
      key: "isActive",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Tất cả",
      options: [
        { label: "Tất cả", value: null },
        { label: "Kích hoạt", value: true },
        { label: "Tắt", value: false },
      ],
      col: 6,
    },
  ];

  function openCreate() {
    setEditItem(undefined);
    setSheetOpen(true);
  }

  function openEdit(item: EmergencyBroadcastDto) {
    setEditItem(item);
    setSheetOpen(true);
  }

  async function handleToggle(item: EmergencyBroadcastDto) {
    await onToggleStatus({
      id: item.id,
      isActive: !item.isActive,
    });
  }

  async function handleDeleteConfirm() {
    if (!selectedItem) return;
    await onDelete(selectedItem.id);
    setSelectedItem(null);
  }

  function getTargetLabel(item: EmergencyBroadcastDto): string {
    if (item.device) return `Thiết bị: ${item.device.name}`;
    if (item.branch) return `Chi nhánh: ${item.branch.name}`;
    if (item.deviceGroup) return `Nhóm: ${item.deviceGroup.name}`;
    return item.targetType;
  }

  function isExpired(item: EmergencyBroadcastDto): boolean {
    return new Date(item.expiresAt) < new Date();
  }

  function getStatusBadge(item: EmergencyBroadcastDto) {
    if (!item.isActive) return <Badge variant="secondary">Tắt</Badge>;
    if (isExpired(item))
      return (
        <Badge variant="outline" className="text-orange-500 border-orange-400">
          Hết hạn
        </Badge>
      );
    const now = new Date();
    const starts = new Date(item.startsAt);
    if (starts > now)
      return (
        <Badge variant="outline" className="text-blue-500 border-blue-400">
          Chờ phát
        </Badge>
      );
    return <Badge className="bg-red-600 text-white animate-pulse">🔴 Đang phát</Badge>;
  }

  const columns: TableColumn<EmergencyBroadcastDto>[] = [
    {
      field: "media",
      header: "Media",
      width: 250,
      render: (item) => {
        if (!item.media) return <span className="text-muted-foreground text-xs">—</span>;
        return (
          <div className="flex items-center gap-3">
            {item.media.fileType === "IMAGE" ? (
              <img
                src={item.media.fileUrl}
                alt={item.media.name}
                className="h-10 w-16 object-cover rounded-md border border-border"
              />
            ) : (
              <div className="h-10 w-16 flex items-center justify-center rounded-md border border-border bg-muted text-xs text-muted-foreground">
                VIDEO
              </div>
            )}
            <span className="text-xs text-muted-foreground max-w-30 truncate">
              {item.media.name}
            </span>
          </div>
        );
      },
    },
    {
      field: "targetType",
      header: "Mục tiêu",
      width: 200,
      render: (item) => (
        <span className="text-xs bg-muted px-2 py-1 rounded-md">{getTargetLabel(item)}</span>
      ),
    },
    {
      field: "message",
      header: "Nội dung cảnh báo",
      width: 250,
      render: (item) => {
        if (!item.message)
          return <span className="text-muted-foreground text-xs italic">Không có chữ chạy</span>;
        return (
          <p className="text-xs text-foreground truncate max-w-xs" title={item.message}>
            {item.message}
          </p>
        );
      },
    },
    {
      field: "startsAt",
      header: "Thời gian hiệu lực",
      width: 200,
      render: (item) => (
        <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          <span>
            Bắt đầu:{" "}
            <span className="text-foreground font-medium">{formatDateTime(item.startsAt)}</span>
          </span>
          <span>
            Kết thúc:{" "}
            <span className="text-foreground font-medium">{formatDateTime(item.expiresAt)}</span>
          </span>
        </div>
      ),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      render: (item) => getStatusBadge(item),
    },
    {
      field: "isActive",
      header: "Kích hoạt",
      width: 100,
      align: "center",
      render: (item) => (
        <Switch
          checked={item.isActive}
          disabled={isToggling}
          onCheckedChange={() => handleToggle(item)}
        />
      ),
    },
  ];

  const rowActions: RowAction<EmergencyBroadcastDto>[] = [
    {
      key: "edit",
      icon: <Pencil className="size-4" />,
      tooltip: "Chỉnh sửa",
      onClick: (record) => openEdit(record),
    },
    {
      key: "delete",
      icon: <Trash2 className="size-4" />,
      tooltip: "Xóa",
      severity: "danger",
      onClick: (record) => {
        setSelectedItem(record);
        confirmRef.current?.show();
      },
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/10 text-red-600">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Phát khẩn cấp</h1>
              <p className="text-sm text-muted-foreground">
                Gửi thông báo khẩn cấp xuống thiết bị ngay lập tức
              </p>
            </div>
          </div>
          <Button onClick={openCreate} className="bg-red-600 hover:bg-red-700 text-white gap-2">
            <PlusCircle className="size-4" />
            Tạo phát khẩn cấp
          </Button>
        </div>

        <FilterCustom
          fields={filterFields}
          filters={filter}
          onFiltersChange={handleFiltersChange}
          onSearch={() => handleSearch(false)}
          onClear={() => handleSearch(true)}
        />

        <TableCustom<EmergencyBroadcastDto>
          data={data || []}
          columns={columns}
          loading={isLoading || isToggling || isDeleting}
          stripedRows={true}
          showGridlines={true}
          scrollable={true}
          emptyText="Chưa có thông báo khẩn cấp nào"
          pagination={{
            current: Math.floor(pagination.skip / pagination.take) + 1,
            pageSize: pagination.take,
            total: total || 0,
            showTotal: true,
          }}
          onPageChange={handlePageChange}
          rowActions={rowActions}
          toolbar={{
            show: true,
            align: "between",
            showRefreshButton: true,
            onRefresh: refetch,
          }}
        />
      </div>

      <AddEmergencySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        initData={editItem}
        onSuccess={() => refetch()}
      />

      <ActionConfirm
        ref={confirmRef}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa phát khẩn cấp này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </BaseView>
  );
}
