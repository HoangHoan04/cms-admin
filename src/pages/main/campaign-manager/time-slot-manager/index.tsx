import { formatTime } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { MiniDayTrack } from "@/components/schedule/DayTrack";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { FilterTimeSlotDto, TimeSlotDto } from "@/dto";
import { useTableList } from "@/hooks/table-list";
import { usePaginationTimeSlot, useToggleTimeSlotStatus } from "@/hooks/time-slot";
import { Clock, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import TimeSlotForm from "./TimeSlotForm";

export default function TimeSlotManagerPage() {
  const list = useTableList<FilterTimeSlotDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationTimeSlot(list.params);
  const { onToggleStatus } = useToggleTimeSlotStatus();
  const [form, setForm] = useState<{ timeSlot?: TimeSlotDto } | null>(null);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm khung giờ
    </Button>
  );

  const filterFields: FilterField[] = [
    activeFilterField,
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên khung giờ" },
  ];

  const columns: TableColumn<TimeSlotDto>[] = [
    {
      field: "name",
      header: "Khung giờ",
      width: 180,
      body: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      field: "track",
      header: "Trong ngày",
      width: 280,
      body: (row) => <MiniDayTrack slot={row} className="block h-3.5 w-full" />,
    },
    {
      field: "startTime",
      header: "Bắt đầu",
      width: 80,
      body: (row) => formatTime(row.startTime),
    },
    { field: "endTime", header: "Kết thúc", width: 80, body: (row) => formatTime(row.endTime) },
    { field: "description", header: "Mô tả", width: 220 },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`khung giờ ${row.name}`}
          onToggle={() => onToggleStatus({ id: row.id })}
        />
      ),
    },
  ];

  return (
    <BaseView actions={addButton}>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="time-slot"
        unit="khung giờ"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setForm({ timeSlot: row })}
        rowActions={[
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => setForm({ timeSlot: row }),
          },
        ]}
        empty={{
          icon: Clock,
          description: "Đặt tên cho các khoảng giờ hay dùng để chọn nhanh khi lên lịch.",
          action: addButton,
        }}
      />
      {form && <TimeSlotForm timeSlot={form.timeSlot} onClose={() => setForm(null)} />}
    </BaseView>
  );
}
