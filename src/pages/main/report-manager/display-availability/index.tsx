import { formatDateTime } from "@/common/helpers";
import { DailyBars, DailyLine } from "@/components/charts/DailyCharts";
import { availabilityDomain, percent } from "@/components/charts/percent";
import { toOptions } from "@/components/common/OptionList";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import BaseView from "@/components/layout/BaseView";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Progress } from "@/components/ui/progress";
import { DEVICE_STATUSES, getDeviceStatus, toStatusOptions } from "@/config/status";
import type { DisplayAvailabilityDeviceItemDto, DisplayAvailabilityFilterDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import {
  useDisplayAvailabilityKpi,
  useDisplayAvailabilityTrend,
  usePaginationDisplayAvailability,
} from "@/hooks/display-availability";
import type { ExcelColumn } from "@/services/excel.service";
import { MonitorOff } from "lucide-react";
import { useState } from "react";
import { ChartBlock, StatRow } from "../ReportParts";
import { rangeField, useReportList } from "../useReportRange";
import DeviceTimelinePanel from "./DeviceTimelinePanel";

const GOOD_RATE = 95;
const FAIR_RATE = 85;
const rateColor = (rate: number) =>
  rate >= GOOD_RATE ? undefined : rate >= FAIR_RATE ? "bg-dot-warn" : "bg-dot-bad";

const hours = (value: number) =>
  `${value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} giờ`;
const rounded = (value: number | null | undefined, unit: string) =>
  value === null || value === undefined ? "Chưa có" : `${Math.round(value)}${unit}`;

const columns: TableColumn<DisplayAvailabilityDeviceItemDto>[] = [
  {
    field: "name",
    header: "Màn hình",
    width: 180,
    body: (row) => <span className="font-medium">{row.name}</span>,
  },
  { field: "branch", header: "Chi nhánh", width: 120, body: (row) => row.branch?.name },
  {
    field: "status",
    header: "Trạng thái",
    width: 130,
    body: (row) => <DeviceStatusTag status={row.status} />,
  },
  {
    field: "uptimeRate",
    header: "Tỷ lệ sẵn sàng",
    width: 150,
    body: (row) => (
      <span className="flex items-center gap-2.5">
        <Progress
          value={row.uptimeRate}
          aria-label={`Tỷ lệ sẵn sàng của ${row.name}`}
          className="h-1 w-16"
          indicatorClassName={rateColor(row.uptimeRate)}
        />
        {percent(row.uptimeRate)}
      </span>
    ),
  },
  {
    field: "uptimeHours",
    header: "Hoạt động",
    width: 100,
    align: "right",
    body: (row) => hours(row.uptimeHours),
  },
  {
    field: "downtimeHours",
    header: "Gián đoạn",
    width: 100,
    align: "right",
    body: (row) => hours(row.downtimeHours),
  },
  {
    field: "avgCpu",
    header: "CPU",
    width: 80,
    align: "right",
    body: (row) => rounded(row.avgCpu, "%"),
  },
  {
    field: "avgRam",
    header: "RAM",
    width: 80,
    align: "right",
    body: (row) => rounded(row.avgRam, "%"),
  },
  {
    field: "avgTemp",
    header: "Nhiệt độ",
    width: 90,
    align: "right",
    body: (row) => rounded(row.avgTemp, "°C"),
  },
];

const excelColumns: ExcelColumn<DisplayAvailabilityDeviceItemDto>[] = [
  { key: "name", header: "Màn hình" },
  { key: "deviceCode", header: "Mã thiết bị" },
  { key: "branch", header: "Chi nhánh", exportFormatter: (_, r) => r.branch?.name },
  { key: "deviceGroup", header: "Nhóm thiết bị", exportFormatter: (_, r) => r.deviceGroup?.name },
  {
    key: "status",
    header: "Trạng thái",
    exportFormatter: (_, r) => getDeviceStatus(r.status).name,
  },
  { key: "uptimeRate", header: "Tỷ lệ sẵn sàng (%)" },
  { key: "uptimeHours", header: "Hoạt động (giờ)" },
  { key: "downtimeHours", header: "Gián đoạn (giờ)" },
  { key: "avgCpu", header: "CPU trung bình (%)" },
  { key: "avgRam", header: "RAM trung bình (%)" },
  { key: "avgTemp", header: "Nhiệt độ trung bình (°C)" },
  {
    key: "lastPingAt",
    header: "Nhịp gần nhất",
    exportFormatter: (v) => (v ? formatDateTime(v as string, "DD/MM/YYYY HH:mm") : ""),
  },
];

export default function DisplayAvailabilityPage() {
  const { list, params, where, days } = useReportList<DisplayAvailabilityFilterDto>(["status"]);
  const { data, total, isLoading, error, refetch } = usePaginationDisplayAvailability(params);
  const { data: kpi, isLoading: loadingKpi } = useDisplayAvailabilityKpi(where);
  const { data: trend, isLoading: loadingTrend } = useDisplayAvailabilityTrend(where);
  const { data: branches } = useSelectBoxBranch();
  const { data: groups } = useSelectBoxDeviceGroup();
  const [selected, setSelected] = useState<string | null>(null);

  const filterFields: FilterField[] = [
    rangeField,
    { key: "branchId", label: "Chi nhánh", type: "select", options: toOptions(branches) },
    { key: "groupId", label: "Nhóm thiết bị", type: "select", options: toOptions(groups) },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: toStatusOptions(DEVICE_STATUSES),
    },
    { key: "search", label: "Tìm", type: "search", placeholder: "Tìm tên, mã thiết bị" },
  ];

  const rates = trend.map((d) => ({ date: d.date, value: d.uptimeRate }));
  const stopped = [
    kpi?.offlineDevices && `${kpi.offlineDevices} ngoại tuyến`,
    kpi?.errorDevices && `${kpi.errorDevices} lỗi`,
  ].filter(Boolean);

  return (
    <BaseView
      className="flex flex-col"
      actions={<ExcelButtons rows={data} columns={excelColumns} fileKey="hoat_dong_man_hinh" />}
    >
      <FilterCustom fields={filterFields} list={list} />
      <StatRow
        loading={loadingKpi}
        stats={[
          {
            label: "Tỷ lệ sẵn sàng",
            value: kpi?.totalDevices ? percent(kpi.avgAvailabilityRate) : "Chưa có",
            note: `trung bình ${days} ngày`,
          },
          {
            label: "Màn hình trực tuyến",
            value: `${kpi?.onlineDevices ?? 0} trên ${kpi?.totalDevices ?? 0}`,
            note: stopped.join(", ") || "không có màn hình nào gặp sự cố",
          },
          {
            label: "Tổng giờ hoạt động",
            value: hours(Math.round(kpi?.totalUptimeHours ?? 0)),
            note: `gián đoạn ${hours(Math.round(kpi?.totalDowntimeHours ?? 0))}`,
          },
          {
            label: "Nhiệt độ trung bình",
            value: kpi?.avgTemperature ? `${Math.round(kpi.avgTemperature)}°C` : "Chưa có",
            note:
              !!kpi?.avgCpuUsage &&
              `CPU ${Math.round(kpi.avgCpuUsage)}%, RAM ${Math.round(kpi.avgRamUsage)}%`,
          },
        ]}
      />
      <div className="grid shrink-0 gap-px border-b border-border bg-border lg:grid-cols-2">
        <ChartBlock title="Tỷ lệ màn hình có tín hiệu theo ngày" loading={loadingTrend}>
          <DailyLine
            name="Có tín hiệu"
            data={rates}
            format={percent}
            domain={availabilityDomain(rates)}
          />
        </ChartBlock>
        <ChartBlock title="Số màn hình có tín hiệu theo ngày" loading={loadingTrend}>
          <DailyBars
            name="Màn hình"
            data={trend.map((d) => ({ date: d.date, value: d.onlineCount }))}
          />
        </ChartBlock>
      </div>
      <TableCustom
        id="display-availability"
        scroll="page"
        unit="màn hình"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setSelected(row.id)}
        isActiveRow={(row) => row.id === selected}
        empty={{ icon: MonitorOff, title: "Chưa có màn hình nào" }}
      />
      {selected && <DeviceTimelinePanel deviceId={selected} onClose={() => setSelected(null)} />}
    </BaseView>
  );
}
