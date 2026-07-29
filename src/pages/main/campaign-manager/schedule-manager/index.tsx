import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { PaginationDto } from "@/dto";
import type { FilterPlaylistDto, PlaylistDto } from "@/dto/playlist.dto";
import { usePaginationPlaylist } from "@/hooks/playlist";
import { useRouter } from "@/routes/hooks";
import { Calendar, Eye } from "lucide-react";
import { useState } from "react";

const initFilter: FilterPlaylistDto = {
  name: "",
  approvalStatus: enumData.PLAYLIST_STATUS.APPROVED.code,
  isDeleted: false,
};

export default function ScheduleManagerPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterPlaylistDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterPlaylistDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });

  const { data, isLoading, refetch, total } = usePaginationPlaylist(pagination);

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên playlist",
      type: "input",
      placeholder: "Nhập tên playlist",
      col: 8,
    },
  ];

  const columns: TableColumn<PlaylistDto>[] = [
    {
      field: "name",
      header: "Playlist",
      width: 260,
      frozen: true,
      sortable: true,
    },
    {
      field: "layout",
      header: "Layout",
      width: 200,
      body: (row) => row.layout?.name || "—",
    },
    {
      field: "approvalStatus",
      header: "Trạng thái duyệt",
      width: 150,
      align: "center",
      body: (row) => (
        <StatusTag
          colorClass={enumData.PLAYLIST_STATUS[row.approvalStatus]?.colorClass}
          value={enumData.PLAYLIST_STATUS[row.approvalStatus]?.name || "N/A"}
        />
      ),
    },
    {
      field: "createdAt",
      header: "Ngày tạo",
      width: 170,
      type: "datetime",
    },
  ];

  const goAssign = (playlistId: string) => {
    router.push(
      ROUTES.MAIN.CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER.children.ASSIGN_SCHEDULE.path.replace(
        ":playlistId",
        playlistId,
      ),
    );
  };

  const rowActions: RowAction<PlaylistDto>[] = [
    {
      key: "assign",
      icon: <Calendar className="size-3.5" />,
      tooltip: "Thiết lập lịch phát",
      severity: "success",
      onClick: (record) => goAssign(record.id),
    },
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem playlist",
      severity: "info",
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.DETAIL_PLAYLIST.path.replace(
            ":id",
            record.id,
          ),
        ),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(f) => setFilter(f as FilterPlaylistDto)}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<PlaylistDto>
        data={data || []}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có playlist đã duyệt để cấu hình lịch phát"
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
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
    </BaseView>
  );
}
