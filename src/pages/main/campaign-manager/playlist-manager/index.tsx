import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { LayoutCell } from "@/components/common/LayoutPreview";
import { toOptions } from "@/components/common/OptionList";
import { PersonCell } from "@/components/common/PersonAvatar";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type RowAction, type TableColumn } from "@/components/layout/TableCustom";
import { MediaCell } from "@/components/media/MediaThumb";
import { ApprovalTag } from "@/components/playlist/ApprovalTag";
import { slotText } from "@/components/schedule/scheduleRows";
import {
  isEditable,
  playlistPaths,
  usePlaylistActions,
} from "@/components/playlist/usePlaylistActions";
import { Button } from "@/components/ui/button";
import { activeFilterField, APPROVAL_STATUSES, toStatusOptions } from "@/config/status";
import type { FilterPlaylistDto, PlaylistDto } from "@/dto";
import { useSelectBoxLayout } from "@/hooks/layout";
import { usePaginationPlaylist } from "@/hooks/playlist";
import { useTableList } from "@/hooks/table-list";
import { CalendarPlus, Check, Eye, ListVideo, Pencil, Plus, Rows3, Send, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

/** "06:00 đến 10:00, 3 lịch". Nhiều khung giờ thì chỉ ghi số lịch. */
const scheduleText = ({ targetCount = 0, timeSlots = [] }: PlaylistDto) => {
  if (!targetCount) return "Chưa đặt lịch";
  if (timeSlots.length > 1) return `${timeSlots.length} khung giờ, ${targetCount} lịch`;
  return `${slotText(timeSlots[0])}, ${targetCount} lịch`;
};

export default function PlaylistManagerPage() {
  const navigate = useNavigate();
  const [grouped, setGrouped] = useState(true);
  const list = useTableList<FilterPlaylistDto>({ isDeleted: false }, ["approvalStatus"]);
  const { data, total, isLoading, error, refetch } = usePaginationPlaylist(list.params);
  const { data: layouts } = useSelectBoxLayout();
  const actions = usePlaylistActions();

  const filterFields: FilterField[] = [
    {
      key: "approvalStatus",
      label: "Trạng thái duyệt",
      type: "select",
      options: toStatusOptions(APPROVAL_STATUSES),
    },
    { key: "layoutId", label: "Bố cục", type: "select", options: toOptions(layouts) },
    activeFilterField,
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên danh sách phát" },
  ];

  const columns: TableColumn<PlaylistDto>[] = [
    {
      field: "name",
      header: "Danh sách phát",
      width: 230,
      body: (row) => <MediaCell media={{ ...row.thumbnail, name: row.name }} />,
    },
    {
      field: "approvalStatus",
      header: "Trạng thái",
      width: 120,
      hidden: grouped,
      body: (row) => <ApprovalTag status={row.approvalStatus} />,
    },
    {
      field: "layout",
      header: "Bố cục",
      width: 150,
      body: (row) => <LayoutCell layout={row.layout} />,
    },
    {
      field: "itemCount",
      header: "Media",
      width: 80,
      body: (row) => `${row.itemCount ?? 0} media`,
    },
    { field: "timeSlots", header: "Lịch phát", width: 170, body: scheduleText },
    {
      field: "createdBy",
      header: "Người tạo",
      width: 130,
      body: (row) => <PersonCell name={row.createdByName} />,
    },
    { field: "createdAt", header: "Ngày tạo", width: 100, type: "date" },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 90,
      hidden: true,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={row.name}
          offMessage="Danh sách phát ngừng chiếu trên mọi màn hình đang dùng nó."
          onToggle={() => actions.toggle(row)}
        />
      ),
    },
  ];

  const rowActions: RowAction<PlaylistDto>[] = [
    {
      key: "reject",
      label: "Từ chối",
      icon: X,
      primary: "ghost",
      visible: (row) => row.approvalStatus === "PENDING_APPROVAL",
      onClick: actions.reject,
    },
    {
      key: "approve",
      label: "Duyệt",
      icon: Check,
      primary: true,
      visible: (row) => row.approvalStatus === "PENDING_APPROVAL",
      onClick: actions.approve,
    },
    {
      key: "schedule",
      label: "Đặt lịch",
      icon: CalendarPlus,
      primary: true,
      visible: (row) => row.approvalStatus === "APPROVED",
      onClick: (row) => navigate(playlistPaths.schedule(row.id)),
    },
    {
      key: "submit",
      label: "Gửi duyệt",
      icon: Send,
      primary: true,
      visible: (row) => row.approvalStatus === "DRAFT",
      disabled: (row) => !row.itemCount,
      onClick: (row) => actions.submit(row),
    },
    {
      key: "fix",
      label: "Sửa lại",
      icon: Pencil,
      primary: true,
      visible: (row) => row.approvalStatus === "REJECTED",
      onClick: (row) => navigate(playlistPaths.edit(row.id)),
    },
    {
      key: "view",
      label: "Xem chi tiết",
      icon: Eye,
      onClick: (row) => navigate(playlistPaths.detail(row.id)),
    },
    {
      key: "edit",
      label: "Chỉnh sửa",
      icon: Pencil,
      visible: isEditable,
      onClick: (row) => navigate(playlistPaths.edit(row.id)),
    },
  ];

  const addButton = (
    <Button asChild>
      <Link to={playlistPaths.add}>
        <Plus />
        Tạo danh sách phát
      </Link>
    </Button>
  );

  return (
    <BaseView actions={addButton}>
      <FilterCustom
        fields={filterFields}
        list={list}
        end={
          <Button
            variant="outline"
            size="sm"
            aria-pressed={grouped}
            onClick={() => setGrouped((g) => !g)}
          >
            <Rows3 />
            Nhóm: {grouped ? "Trạng thái" : "Không"}
          </Button>
        }
      />
      <TableCustom
        id="playlist"
        unit="danh sách phát"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => navigate(playlistPaths.detail(row.id))}
        rowActions={rowActions}
        rowActionsWidth={190}
        groupBy={
          grouped
            ? {
                groups: APPROVAL_STATUSES.map((s) => ({ key: s.code, name: s.name, tone: s.tone })),
                keyOf: (row) => row.approvalStatus,
              }
            : undefined
        }
        empty={{
          icon: ListVideo,
          description: "Ghép media vào bố cục, gửi duyệt rồi đặt lịch để phát lên màn hình.",
          action: addButton,
        }}
      />
    </BaseView>
  );
}
