import { isTargetOnDate, targetName } from "@/common/helpers";
import { LayoutCell } from "@/components/common/LayoutPreview";
import { toOptions } from "@/components/common/OptionList";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { MediaCell } from "@/components/media/MediaThumb";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import { slotText } from "@/components/schedule/scheduleRows";
import { targetTypes } from "@/components/schedule/targetTypes";
import type { FilterPlaylistDto, PlaylistDto, PlaylistTargetDto } from "@/dto";
import { useSelectBoxLayout } from "@/hooks/layout";
import { useAllPlaylistTargets } from "@/hooks/overview";
import { usePaginationPlaylist } from "@/hooks/playlist";
import { useTableList } from "@/hooks/table-list";
import { useNow } from "@/hooks/useNow";
import dayjs from "dayjs";
import { CalendarPlus, Eye, ListVideo } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

const MAX_TARGETS = 2;

/** Các danh sách phát đã duyệt và nơi đang phát của từng danh sách */
export default function ScheduleList({ viewSwitch }: { viewSwitch: ReactNode }) {
  const navigate = useNavigate();
  const today = dayjs(useNow());
  const list = useTableList<FilterPlaylistDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationPlaylist({
    ...list.params,
    where: { ...list.params.where, approvalStatus: "APPROVED" },
  });
  const { data: targets } = useAllPlaylistTargets();
  const { data: layouts } = useSelectBoxLayout();
  const open = (row: PlaylistDto) => navigate(playlistPaths.schedule(row.id));

  const targetsOf = (row: PlaylistDto) =>
    targets.filter((t) => t.playlistId === row.id && t.isActive);

  const filterFields: FilterField[] = [
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên danh sách phát" },
    { key: "layoutId", label: "Bố cục", type: "select", options: toOptions(layouts) },
  ];

  const columns: TableColumn<PlaylistDto>[] = [
    {
      field: "name",
      header: "Danh sách phát",
      width: 220,
      body: (row) => <MediaCell media={{ ...row.thumbnail, name: row.name }} />,
    },
    {
      field: "layout",
      header: "Bố cục",
      width: 150,
      body: (row) => <LayoutCell layout={row.layout} />,
    },
    {
      field: "timeSlots",
      header: "Hôm nay",
      width: 180,
      body: (row) => {
        const slots = new Set(
          targetsOf(row)
            .filter((t) => isTargetOnDate(t, today))
            .map((t) => slotText(t.timeSlot)),
        );
        if (!slots.size) return "Không phát";
        return slots.size > 1 ? `${slots.size} khung giờ` : [...slots][0];
      },
    },
    {
      field: "targets",
      header: "Phát tới",
      width: 260,
      body: (row) => <TargetChips targets={targetsOf(row)} />,
    },
    { field: "createdAt", header: "Ngày tạo", width: 100, type: "date" },
  ];

  return (
    <>
      <FilterCustom fields={filterFields} list={list} end={viewSwitch} />
      <TableCustom
        id="schedule"
        unit="danh sách phát"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={open}
        rowActions={[
          {
            key: "schedule",
            label: "Đặt lịch",
            icon: CalendarPlus,
            primary: true,
            onClick: open,
          },
          {
            key: "view",
            label: "Xem nội dung",
            icon: Eye,
            onClick: (row) => navigate(playlistPaths.detail(row.id)),
          },
        ]}
        empty={{
          icon: ListVideo,
          title: "Chưa có danh sách phát nào được duyệt",
          description: "Danh sách phát cần được duyệt trước khi đặt lịch.",
        }}
      />
    </>
  );
}

function TargetChips({ targets }: { targets: PlaylistTargetDto[] }) {
  if (!targets.length) return <span className="text-muted-foreground">Chưa đặt lịch</span>;
  const names = [...new Map(targets.map((t) => [targetName(t), t.targetType]))];

  return (
    <span className="flex items-center gap-1">
      {names.slice(0, MAX_TARGETS).map(([name, type]) => {
        const { icon: Icon } = targetTypes[type];
        return (
          <span
            key={name}
            className="inline-flex h-[22px] min-w-0 items-center gap-1 rounded-sm border border-border px-1.5 text-xs"
          >
            <Icon className="size-3 shrink-0 text-muted-foreground" />
            <span className="truncate">{name}</span>
          </span>
        );
      })}
      {names.length > MAX_TARGETS && (
        <span
          title={names.map(([name]) => name).join(", ")}
          className="inline-flex h-[22px] shrink-0 items-center rounded-sm border border-border px-1.5 text-xs"
        >
          +{names.length - MAX_TARGETS}
        </span>
      )}
    </span>
  );
}
