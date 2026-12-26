import {
  formatDate,
  recurrenceText,
  type TargetState,
  targetName,
  targetState,
} from "@/common/helpers";
import TableCustom, { type RowAction, type TableColumn } from "@/components/layout/TableCustom";
import { StatusTag, type Tone } from "@/components/ui/status-tag";
import type { PlaylistTargetDto } from "@/dto";
import { useNow } from "@/hooks/useNow";
import dayjs from "dayjs";
import { CalendarX2 } from "lucide-react";
import type { ReactNode } from "react";
import { MiniDayTrack } from "./DayTrack";
import { slotText } from "./scheduleRows";
import { targetTypes } from "./targetTypes";

const states: Record<TargetState, { name: string; tone: Tone }> = {
  // Chỉ biết là đúng giờ, lịch ưu tiên hơn vẫn có thể đang chiếm màn hình
  playing: { name: "Đang trong giờ", tone: "brand" },
  today: { name: "Phát hôm nay", tone: "ok" },
  upcoming: { name: "Sắp phát", tone: "warn" },
  ended: { name: "Đã kết thúc", tone: "off" },
  off: { name: "Đã tắt", tone: "off" },
};

/** Các lịch của một danh sách phát */
export default function TargetTable({
  data,
  loading,
  error,
  onRefresh,
  onRowClick,
  rowActions,
  emptyAction,
  showPlaylist,
}: {
  data: PlaylistTargetDto[];
  loading?: boolean;
  error?: unknown;
  onRefresh?: () => unknown;
  onRowClick?: (row: PlaylistTargetDto) => void;
  rowActions?: RowAction<PlaylistTargetDto>[];
  emptyAction?: ReactNode;
  /** Thêm cột danh sách phát, dùng khi các lịch thuộc nhiều danh sách khác nhau */
  showPlaylist?: boolean;
}) {
  const now = dayjs(useNow());

  const columns: TableColumn<PlaylistTargetDto>[] = [
    {
      field: "playlist",
      header: "Danh sách phát",
      width: 180,
      hidden: !showPlaylist,
      body: (row) => <span className="font-medium">{row.playlist?.name}</span>,
    },
    {
      field: "targetType",
      header: "Phát tới",
      width: 190,
      body: (row) => {
        const { icon: Icon, label } = targetTypes[row.targetType];
        return (
          <span className="flex items-center gap-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{targetName(row)}</span>
              <span className="truncate text-xs text-muted-foreground">
                {row.eventName ? `${label}, ${row.eventName}` : label}
              </span>
            </span>
          </span>
        );
      },
    },
    {
      field: "timeSlot",
      header: "Khung giờ",
      width: 220,
      body: (row) => (
        <span className="flex items-center gap-2.5">
          <MiniDayTrack slot={row.timeSlot} />
          {slotText(row.timeSlot)}
        </span>
      ),
    },
    {
      field: "startDate",
      header: "Thời hạn",
      width: 200,
      body: (row) => `${formatDate(row.startDate)} đến ${formatDate(row.endDate)}`,
    },
    { field: "recurrenceType", header: "Lặp lại", width: 170, body: recurrenceText },
    { field: "priority", header: "Ưu tiên", width: 70 },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 120,
      body: (row) => {
        const state = states[targetState(row, now)];
        return <StatusTag tone={state.tone} value={state.name} />;
      },
    },
  ];

  return (
    <TableCustom
      unit="lịch"
      data={data}
      columns={columns}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      onRowClick={onRowClick}
      rowActions={rowActions}
      empty={{
        icon: CalendarX2,
        title: "Chưa có lịch phát",
        description: showPlaylist
          ? "Đặt lịch cho một danh sách phát đã duyệt để chiếu lên màn hình này."
          : "Thêm lịch để danh sách phát này được chiếu lên màn hình.",
        action: emptyAction,
      }}
      footnote="Khi trùng giờ, lịch có số ưu tiên nhỏ hơn được phát trước."
    />
  );
}
