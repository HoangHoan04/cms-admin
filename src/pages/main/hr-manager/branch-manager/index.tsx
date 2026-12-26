import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { toOptions } from "@/components/common/OptionList";
import BaseView from "@/components/layout/BaseView";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { BranchDto, FilterBranchDto } from "@/dto";
import { usePaginationBranch, useToggleBranchStatus } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useAllDevices } from "@/hooks/overview";
import { useTableList } from "@/hooks/table-list";
import { API_ENDPOINTS } from "@/services";
import type { ExcelColumn } from "@/services/excel.service";
import { Eye, MapPin, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import BranchFormDialog from "./add";
import BranchDetailPanel from "./detail";

export default function BranchManagerPage() {
  const list = useTableList<FilterBranchDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationBranch(list.params);
  const { data: companies } = useSelectBoxCompany();
  const { data: devices } = useAllDevices();
  const { onToggleStatus } = useToggleBranchStatus();
  const [form, setForm] = useState<{ id?: string } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm chi nhánh
    </Button>
  );

  const excelColumns: ExcelColumn<BranchDto>[] = [
    { key: "code", header: "Mã chi nhánh", sampleValue: "CN001" },
    { key: "name", header: "Tên chi nhánh", sampleValue: "Chi nhánh Hà Nội" },
    {
      key: "companyCode",
      header: "Mã công ty",
      sampleValue: "CT001",
      exportFormatter: (_, row) => companies?.find((c) => c.id === row.companyId)?.code,
    },
    { key: "address", header: "Địa chỉ", sampleValue: "123 Đường Láng, Hà Nội" },
    { key: "phone", header: "Số điện thoại", sampleValue: "0900000000" },
    { key: "email", header: "Email", sampleValue: "hanoi@example.com" },
    { key: "timezone", header: "Múi giờ", sampleValue: "Asia/Ho_Chi_Minh" },
  ];

  const filterFields: FilterField[] = [
    { key: "name", label: "Tên chi nhánh", type: "search", placeholder: "Tìm tên chi nhánh" },
    { key: "companyId", label: "Công ty", type: "select", options: toOptions(companies) },
    { key: "code", label: "Mã", type: "text", placeholder: "Nhập mã chi nhánh" },
    { key: "address", label: "Địa chỉ", type: "text", placeholder: "Nhập địa chỉ" },
    { key: "phone", label: "Số điện thoại", type: "text", placeholder: "Nhập số điện thoại" },
    activeFilterField,
  ];

  const columns: TableColumn<BranchDto>[] = [
    {
      field: "name",
      header: "Chi nhánh",
      width: 200,
      body: (row) => (
        <span className="flex items-center gap-2.5">
          <MapPin className="size-4 shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{row.name}</span>
            <span className="truncate text-xs text-muted-foreground">{row.code}</span>
          </span>
        </span>
      ),
    },
    { field: "address", header: "Địa chỉ", width: 250 },
    { field: "phone", header: "Số điện thoại", width: 130 },
    { field: "email", header: "Email", width: 170, hidden: true },
    { field: "timezone", header: "Múi giờ", width: 150 },
    {
      field: "devices",
      header: "Màn hình",
      width: 90,
      body: (row) => devices.filter((d) => d.branchId === row.id).length,
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`chi nhánh ${row.name}`}
          onToggle={() => onToggleStatus({ id: row.id, isDeleted: !row.isDeleted })}
        />
      ),
    },
  ];

  return (
    <BaseView
      actions={
        <>
          <ExcelButtons
            columns={excelColumns}
            rows={data}
            fileKey="chi_nhanh"
            importEndpoint={API_ENDPOINTS.BRANCH.IMPORT_EXCEL}
            onImported={() => refetch()}
          />
          {addButton}
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="branch"
        unit="chi nhánh"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        rowActions={[
          { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setDetailId(row.id) },
          { key: "edit", label: "Chỉnh sửa", icon: Pencil, onClick: (row) => setForm(row) },
        ]}
        empty={{ icon: MapPin, action: addButton }}
      />

      {form && <BranchFormDialog id={form.id} onClose={() => setForm(null)} />}
      {detailId && (
        <BranchDetailPanel
          id={detailId}
          onClose={() => setDetailId(null)}
          onEdit={() => {
            setForm({ id: detailId });
            setDetailId(null);
          }}
        />
      )}
    </BaseView>
  );
}
