import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import BaseView from "@/components/layout/BaseView";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { CompanyDto, FilterCompanyDto } from "@/dto";
import { usePaginationCompany, useToggleCompanyStatus } from "@/hooks/company";
import { useTableList } from "@/hooks/table-list";
import { API_ENDPOINTS } from "@/services";
import type { ExcelColumn } from "@/services/excel.service";
import { Building2, Eye, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import CompanyFormDialog from "./add";
import CompanyDetailPanel from "./detail";

const excelColumns: ExcelColumn<CompanyDto>[] = [
  { key: "code", header: "Mã công ty", sampleValue: "CT001" },
  { key: "name", header: "Tên công ty", sampleValue: "Công ty Minh Hoạ" },
  { key: "address", header: "Địa chỉ", sampleValue: "123 Đường Láng, Hà Nội" },
  { key: "phone", header: "Số điện thoại", sampleValue: "0900000000" },
  { key: "email", header: "Email", sampleValue: "lienhe@example.com" },
];

const filterFields: FilterField[] = [
  { key: "name", label: "Tên công ty", type: "search", placeholder: "Tìm tên công ty" },
  { key: "code", label: "Mã", type: "text", placeholder: "Nhập mã công ty" },
  { key: "phone", label: "Số điện thoại", type: "text", placeholder: "Nhập số điện thoại" },
  { key: "email", label: "Email", type: "text", placeholder: "Nhập email" },
  activeFilterField,
];

export default function CompanyManagerPage() {
  const list = useTableList<FilterCompanyDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationCompany(list.params);
  const { onToggleStatus } = useToggleCompanyStatus();
  const [form, setForm] = useState<{ id?: string } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm công ty
    </Button>
  );

  const columns: TableColumn<CompanyDto>[] = [
    {
      field: "name",
      header: "Công ty",
      width: 240,
      body: (row) => (
        <span className="flex items-center gap-2.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-[10px] font-semibold text-ink-2">
            {row.code.slice(0, 2).toUpperCase()}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{row.name}</span>
            <span className="truncate text-xs text-muted-foreground">{row.code}</span>
          </span>
        </span>
      ),
    },
    { field: "address", header: "Địa chỉ", width: 260 },
    { field: "phone", header: "Số điện thoại", width: 130 },
    { field: "email", header: "Email", width: 180 },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={row.name}
          offMessage="Người dùng của công ty này sẽ không thao tác được cho tới khi bật lại."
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
            fileKey="cong_ty"
            importEndpoint={API_ENDPOINTS.COMPANY.IMPORT_EXCEL}
            onImported={() => refetch()}
          />
          {addButton}
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="company"
        unit="công ty"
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
        empty={{ icon: Building2, action: addButton }}
      />

      {form && <CompanyFormDialog id={form.id} onClose={() => setForm(null)} />}
      {detailId && (
        <CompanyDetailPanel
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
