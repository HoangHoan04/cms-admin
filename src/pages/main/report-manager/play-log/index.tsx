import { formatDateTime, formatDurationText } from "@/common/helpers";
import { toOptions } from "@/components/common/OptionList";
import { DailyBars } from "@/components/charts/DailyCharts";
import { percent } from "@/components/charts/percent";
import BaseView from "@/components/layout/BaseView";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { MediaCell } from "@/components/media/MediaThumb";
import { StatusTag } from "@/components/ui/status-tag";
import { getPlayStatus, PLAY_STATUSES, toStatusOptions } from "@/config/status";
import type { ProofOfPlayDto, ProofOfPlayFilterDto } from "@/dto";
import { useSelectBoxMedia } from "@/hooks/media";
import { useAllDevices } from "@/hooks/overview";
import { useSelectBoxPlaylist } from "@/hooks/playlist";
import {
  usePaginationProofOfPlay,
  useProofOfPlayDailyTrend,
  useProofOfPlayKpiStats,
} from "@/hooks/proof-of-play";
import type { ExcelColumn } from "@/services/excel.service";
import { MonitorPlay } from "lucide-react";
import { ChartBlock, StatRow } from "../ReportParts";
import { fillDays, rangeField, useReportList } from "../useReportRange";

/** Đã phát được bao nhiêu phần của media, null khi media không có thời lượng */
const completion = (row: ProofOfPlayDto) => {
  const full = row.media?.duration;
  return full ? Math.min(100, Math.round((row.durationServed / full) * 100)) : null;
};

const excelColumns: ExcelColumn<ProofOfPlayDto>[] = [
  { key: "media", header: "Media", exportFormatter: (_, r) => r.media?.name },
  { key: "device", header: "Màn hình", exportFormatter: (_, r) => r.device?.name },
  { key: "deviceCode", header: "Mã thiết bị", exportFormatter: (_, r) => r.device?.deviceCode },
  { key: "playlist", header: "Danh sách phát", exportFormatter: (_, r) => r.playlist?.name },
  {
    key: "playedAt",
    header: "Phát lúc",
    exportFormatter: (v) => formatDateTime(v as string, "DD/MM/YYYY HH:mm:ss"),
  },
  { key: "durationServed", header: "Thời lượng (giây)" },
  { key: "completion", header: "Hoàn thành (%)", exportFormatter: (_, r) => completion(r) },
  { key: "status", header: "Trạng thái", exportFormatter: (_, r) => getPlayStatus(r.status).name },
];

export default function PlayLogPage() {
  const { list, params, where, from, days } = useReportList<ProofOfPlayFilterDto>([
    "deviceId",
    "mediaId",
    "playlistId",
  ]);
  const { data, total, isLoading, error, refetch } = usePaginationProofOfPlay(params);
  const kpi = useProofOfPlayKpiStats(where);
  const trend = useProofOfPlayDailyTrend(where);
  const { data: devices } = useAllDevices();
  const { data: medias } = useSelectBoxMedia();
  const { data: playlists } = useSelectBoxPlaylist();

  const filterFields: FilterField[] = [
    rangeField,
    { key: "deviceId", label: "Màn hình", type: "select", options: toOptions(devices) },
    { key: "mediaId", label: "Media", type: "select", options: toOptions(medias) },
    { key: "playlistId", label: "Danh sách phát", type: "select", options: toOptions(playlists) },
    { key: "status", label: "Trạng thái", type: "select", options: toStatusOptions(PLAY_STATUSES) },
  ];

  const columns: TableColumn<ProofOfPlayDto>[] = [
    {
      field: "media",
      header: "Media",
      width: 240,
      // Lượt phát không kèm đường dẫn tệp nên lấy hình từ thư viện
      body: (row) => <MediaCell media={medias?.find((m) => m.id === row.mediaId) ?? row.media} />,
    },
    { field: "device", header: "Màn hình", width: 150, body: (row) => row.device?.name },
    { field: "playlist", header: "Danh sách phát", width: 150, body: (row) => row.playlist?.name },
    {
      field: "playedAt",
      header: "Phát lúc",
      width: 160,
      body: (row) => formatDateTime(row.playedAt, "DD/MM/YYYY HH:mm:ss"),
    },
    {
      field: "durationServed",
      header: "Thời lượng",
      width: 100,
      body: (row) => formatDurationText(row.durationServed),
    },
    {
      field: "completion",
      header: "Hoàn thành",
      width: 100,
      body: (row) => {
        const value = completion(row);
        return value === null ? "" : `${value}%`;
      },
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (row) => {
        const { tone, name } = getPlayStatus(row.status);
        return <StatusTag tone={tone} value={name} />;
      },
    },
  ];

  const stats = kpi.data;
  const failed = stats ? Math.round(stats.totalPlays * (1 - stats.successRate / 100)) : 0;

  return (
    <BaseView
      className="flex flex-col"
      actions={<ExcelButtons rows={data} columns={excelColumns} fileKey="luot_phat" />}
    >
      <FilterCustom fields={filterFields} list={list} />
      <StatRow
        loading={kpi.isLoading}
        stats={[
          {
            label: "Tổng lượt phát",
            value: (stats?.totalPlays ?? 0).toLocaleString("vi-VN"),
            note: `trong ${days} ngày`,
          },
          {
            label: "Tổng thời lượng",
            value: formatDurationText(stats?.totalDurationServedSec ?? 0),
            note:
              !!stats?.totalPlays &&
              `trung bình ${formatDurationText(stats.totalDurationServedSec / stats.totalPlays)} mỗi lượt`,
          },
          {
            label: "Màn hình có phát",
            value: stats?.totalDevices ?? 0,
            note: `trên ${devices.length} màn hình`,
          },
          {
            label: "Tỷ lệ phát trọn vẹn",
            value: stats?.totalPlays ? percent(stats.successRate) : "Chưa có",
            note: failed > 0 && `${failed.toLocaleString("vi-VN")} lượt bị ngắt hoặc bỏ qua`,
          },
        ]}
      />
      <ChartBlock
        title="Lượt phát theo ngày"
        loading={trend.isLoading}
        className="shrink-0 border-b border-border"
      >
        <DailyBars
          name="Lượt phát"
          data={fillDays(
            trend.data.map((d) => ({ date: d.date, value: d.count })),
            from,
            days,
          )}
        />
      </ChartBlock>
      <TableCustom
        id="play-log"
        scroll="page"
        unit="lượt phát"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        empty={{
          icon: MonitorPlay,
          title: "Chưa có lượt phát nào",
          description: "Màn hình gửi lượt phát về sau khi chiếu xong từng media.",
        }}
      />
    </BaseView>
  );
}
