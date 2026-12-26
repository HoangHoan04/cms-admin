import { enumData } from "@/common/enums";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { FilterScreenResolutionDto, ScreenResolutionDto } from "@/dto";
import {
  usePaginationScreenResolution,
  useToggleScreenResolutionStatus,
} from "@/hooks/screen-resolution";
import { useTableList } from "@/hooks/table-list";
import { Pencil, Plus, Scaling } from "lucide-react";
import { useState } from "react";
import ResolutionForm from "./ResolutionForm";
import { ScreenShape } from "./ScreenShape";

const filterFields: FilterField[] = [
  {
    key: "orientation",
    label: "Chiều hiển thị",
    type: "select",
    options: Object.values(enumData.ORIENTATIONS).map((o) => ({ value: o.code, label: o.name })),
  },
  activeFilterField,
  { key: "label", label: "Tên", type: "search", placeholder: "Tìm tên hiển thị" },
];

export default function ScreenResolutionManagerPage() {
  const list = useTableList<FilterScreenResolutionDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationScreenResolution(list.params);
  const { onToggleStatus } = useToggleScreenResolutionStatus();
  const [form, setForm] = useState<{ item?: ScreenResolutionDto } | null>(null);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm độ phân giải
    </Button>
  );

  const columns: TableColumn<ScreenResolutionDto>[] = [
    {
      field: "label",
      header: "Tên hiển thị",
      width: 260,
      body: (row) => (
        <span className="flex items-center gap-3">
          <span className="grid w-7 shrink-0 place-items-center">
            <ScreenShape width={row.width} height={row.height} size={26} />
          </span>
          <span className="truncate font-medium">{row.label}</span>
        </span>
      ),
    },
    { field: "value", header: "Giá trị", width: 130, mono: true },
    { field: "width", header: "Rộng (px)", width: 100 },
    { field: "height", header: "Cao (px)", width: 100 },
    {
      field: "orientation",
      header: "Chiều hiển thị",
      width: 120,
      body: (row) => enumData.ORIENTATIONS[row.orientation]?.name ?? row.orientation,
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`độ phân giải ${row.label}`}
          onToggle={() => onToggleStatus({ id: row.id, isDeleted: !row.isDeleted })}
        />
      ),
    },
  ];

  return (
    <BaseView actions={addButton}>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="screen-resolution"
        unit="độ phân giải"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setForm({ item: row })}
        rowActions={[
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => setForm({ item: row }),
          },
        ]}
        empty={{ icon: Scaling, action: addButton }}
      />
      {form && <ResolutionForm item={form.item} onClose={() => setForm(null)} />}
    </BaseView>
  );
}
