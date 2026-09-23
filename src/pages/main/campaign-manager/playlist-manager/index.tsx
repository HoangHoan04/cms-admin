import { ROUTES } from "@/common/constants";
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
import type { FilterPlaylistDto, PlaylistDto } from "@/dto/playlist.dto";
import {
  useApprovePlaylist,
  usePaginationPlaylist,
  useRejectPlaylist,
  useSubmitPlaylistApproval,
  useTogglePlaylistStatus,
} from "@/hooks/playlist";
import { useRouter } from "@/routes/hooks";
import {
  Calendar,
  CheckCircle,
  Edit,
  Eye,
  Send,
  SquareCheckBig,
  Trash2,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

const initFilter: FilterPlaylistDto = {
  name: "",
  approvalStatus: undefined,
  isDeleted: undefined,
};

export default function PlaylistManagerPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterPlaylistDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterPlaylistDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<PlaylistDto[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistDto | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "pendingApproval" | "approved" | "rejected" | "deactivate" | "activate" | null
  >(null);

  const confirmRef = useRef<ActionConfirmRef>(null);
  const { data, isLoading, refetch, total } = usePaginationPlaylist(pagination);
  const { onToggleStatus } = useTogglePlaylistStatus();
  const { onSubmit } = useSubmitPlaylistApproval();
  const { onApprove } = useApprovePlaylist();
  const { onReject } = useRejectPlaylist();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterPlaylistDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (
    record: PlaylistDto,
    type: "pendingApproval" | "approved" | "rejected" | "deactivate" | "activate",
  ) => {
    setSelectedPlaylist(record);
    setConfirmAction(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedPlaylist || !confirmAction) return;
    if (confirmAction === "pendingApproval") {
      await onSubmit(selectedPlaylist.id);
    } else if (confirmAction === "approved") {
      await onApprove(selectedPlaylist.id);
    } else if (confirmAction === "rejected") {
      await onReject({ id: selectedPlaylist.id });
    } else if (confirmAction === "deactivate") {
      await onToggleStatus({ id: selectedPlaylist.id, isDeleted: true });
    } else if (confirmAction === "activate") {
      await onToggleStatus({ id: selectedPlaylist.id, isDeleted: false });
    }
    await refetch();
    setSelectedPlaylist(null);
    setConfirmAction(null);
  };

  const handleCreate = () => {
    router.push(ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.ADD_PLAYLIST.path);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên playlist",
      type: "input",
      placeholder: "Nhập tên playlist",
      col: 8,
    },
    {
      key: "approvalStatus",
      label: "Trạng thái duyệt",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.PLAYLIST_STATUS || {}).map((item) => ({
        label: item.name,
        value: item.code,
      })),
      col: 8,
    },
    {
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 8,
    },
  ];

  const columns: TableColumn<PlaylistDto>[] = [
    {
      field: "name",
      header: "Tên playlist",
      width: 250,
      sortable: true,
      frozen: true,
    },
    {
      field: "layout",
      header: "Layout",
      width: 200,
      body: (row) => row.layout?.name || "N/A",
    },
    {
      field: "approvalStatus",
      header: "Trạng thái duyệt",
      width: 160,
      align: "center",
      body: (row) => (
        <StatusTag
          colorClass={enumData.PLAYLIST_STATUS[row.approvalStatus]?.colorClass}
          value={enumData.PLAYLIST_STATUS[row.approvalStatus]?.name || "N/A"}
        />
      ),
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: PlaylistDto) => (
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
    {
      field: "createdAt",
      header: "Ngày tạo",
      width: 180,
      type: "datetime",
    },
  ];

  const rowActions: RowAction<PlaylistDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.DETAIL_PLAYLIST.path.replace(
            ":id",
            record.id,
          ),
        ),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      visible: (record) =>
        record.approvalStatus === enumData.PLAYLIST_STATUS.DRAFT.code ||
        record.approvalStatus === enumData.PLAYLIST_STATUS.REJECTED.code,
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.EDIT_PLAYLIST.path.replace(
            ":id",
            record.id,
          ),
        ),
    },
    {
      key: "schedule",
      icon: <Calendar className="size-3.5" />,
      tooltip: "Thiết lập lịch phát",
      severity: "info",
      visible: (record) => record.approvalStatus === enumData.PLAYLIST_STATUS.APPROVED.code,
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER.children.ASSIGN_SCHEDULE.path.replace(
            ":playlistId",
            record.id,
          ),
        ),
    },
    {
      key: "pendingApproval",
      icon: <Send className="size-3.5" />,
      tooltip: "Gửi duyệt",
      severity: "success",
      visible: (record) => record.approvalStatus === enumData.PLAYLIST_STATUS.DRAFT.code,
      onClick: (record) => askConfirm(record, "pendingApproval"),
    },
    {
      key: "approved",
      icon: <SquareCheckBig className="size-3.5" />,
      tooltip: "Duyệt",
      severity: "success",
      visible: (record) => record.approvalStatus === enumData.PLAYLIST_STATUS.PENDING_APPROVAL.code,
      onClick: (record) => askConfirm(record, "approved"),
    },
    {
      key: "rejected",
      icon: <XCircle className="size-3.5" />,
      tooltip: "Từ chối",
      severity: "danger",
      visible: (record) => record.approvalStatus === enumData.PLAYLIST_STATUS.PENDING_APPROVAL.code,
      onClick: (record) => askConfirm(record, "rejected"),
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

  const confirmConfig = useMemo(
    () => ({
      pendingApproval: {
        title: "Gửi phê duyệt",
        message: "Bạn có chắc muốn gửi playlist này đi phê duyệt?",
        confirmText: "Gửi duyệt",
      },
      approved: {
        title: "Duyệt playlist",
        message: "Bạn có chắc muốn duyệt playlist này? Sau khi duyệt có thể thiết lập lịch phát.",
        confirmText: "Duyệt",
      },
      rejected: {
        title: "Từ chối playlist",
        message: "Bạn có chắc muốn từ chối playlist này?",
        confirmText: "Từ chối",
      },
      deactivate: {
        title: "Ngưng hoạt động",
        message: "Bạn có chắc muốn ngưng hoạt động playlist này?",
        confirmText: "Ngưng",
      },
      activate: {
        title: "Kích hoạt",
        message: "Bạn có chắc muốn kích hoạt playlist này?",
        confirmText: "Kích hoạt",
      },
    }),
    [],
  );

  const currentConfirm = confirmAction ? confirmConfig[confirmAction] : null;

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<PlaylistDto>
        data={data || []}
        columns={columns}
        loading={isLoading}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không tìm thấy danh sách phát nào"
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
              actions={[CommonActions.create(handleCreate, "Tạo Playlist")]}
              justify="start"
              gap="medium"
            />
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
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
