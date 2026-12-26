import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { toOptions } from "@/components/common/OptionList";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { DeviceGroupDto, FilterDeviceGroupDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePaginationDeviceGroup, useToggleDeviceGroupStatus } from "@/hooks/device-group";
import { useTargetDeviceCount } from "@/hooks/overview";
import { useTableList } from "@/hooks/table-list";
import { Boxes, Eye, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import DeviceGroupForm from "./DeviceGroupForm";
import DeviceGroupPanel from "./DeviceGroupPanel";

export default function DeviceGroupManagerPage() {
  const list = useTableList<FilterDeviceGroupDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationDeviceGroup(list.params);
  const { data: branches } = useSelectBoxBranch();
  const { onToggleStatus } = useToggleDeviceGroupStatus();
  const countDevices = useTargetDeviceCount();
  const [form, setForm] = useState<{ group?: DeviceGroupDto } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  // Lấy lại từ danh sách để khung chi tiết luôn theo dữ liệu mới nhất
  const detail = data.find((g) => g.id === detailId);

  const toggle = (row: DeviceGroupDto) => onToggleStatus({ id: row.id, isDeleted: !row.isDeleted });

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Tạo nhóm
    </Button>
  );

  const filterFields: FilterField[] = [
    { key: "branchId", label: "Chi nhánh", type: "select", options: toOptions(branches) },
    activeFilterField,
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên nhóm" },
  ];

  const columns: TableColumn<DeviceGroupDto>[] = [
    {
      field: "name",
      header: "Tên nhóm",
      width: 210,
      body: (row) => (
        <span className="flex items-center gap-2.5">
          <Boxes className="size-4 shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{row.name}</span>
            <span className="truncate text-xs text-muted-foreground">{row.code}</span>
          </span>
        </span>
      ),
    },
    { field: "description", header: "Mô tả", width: 260 },
    { field: "branch", header: "Chi nhánh", width: 140, body: (row) => row.branch?.name },
    {
      field: "devices",
      header: "Màn hình",
      width: 110,
      body: (row) => `${countDevices("DEVICE_GROUP", row.id)} màn hình`,
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`nhóm ${row.name}`}
          onToggle={() => toggle(row)}
        />
      ),
    },
  ];

  return (
    <BaseView actions={addButton}>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="device-group"
        unit="nhóm"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        isActiveRow={(row) => row.id === detailId}
        rowActions={[
          { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setDetailId(row.id) },
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            visible: (row) => !row.isDeleted,
            onClick: (row) => setForm({ group: row }),
          },
        ]}
        empty={{
          icon: Boxes,
          description: "Gom các màn hình cùng vai trò để đặt lịch một lần cho cả nhóm.",
          action: addButton,
        }}
      />
      {detail && (
        <DeviceGroupPanel
          group={detail}
          onClose={() => setDetailId(null)}
          onEdit={() => setForm({ group: detail })}
          onToggle={() => toggle(detail)}
        />
      )}
      {form && <DeviceGroupForm group={form.group} onClose={() => setForm(null)} />}
    </BaseView>
  );
}
