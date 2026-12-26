import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { toOptions } from "@/components/common/OptionList";
import BaseView from "@/components/layout/BaseView";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { DepartmentDto, FilterDepartmentDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import {
  usePaginationDepartment,
  useSelectBoxDepartment,
  useToggleDepartmentStatus,
} from "@/hooks/department";
import { useTableList } from "@/hooks/table-list";
import { cn } from "@/lib/utils";
import { API_ENDPOINTS } from "@/services";
import type { ExcelColumn } from "@/services/excel.service";
import { ChevronDown, Eye, Network, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import DepartmentFormDialog from "./add";
import DepartmentDetailPanel from "./detail";

interface TreeRow extends DepartmentDto {
  depth: number;
  hasChildren: boolean;
}

/** Xếp phòng ban con ngay dưới phòng ban cha. Con của cha không có trong trang thì coi như gốc. */
const toTree = (rows: DepartmentDto[], collapsed: string[]): TreeRow[] => {
  const ids = new Set(rows.map((r) => r.id));
  const childrenOf = (id?: string) =>
    rows.filter((r) =>
      id
        ? r.parentDepartmentId === id
        : !r.parentDepartmentId || !ids.has(r.parentDepartmentId) || r.parentDepartmentId === r.id,
    );
  const seen = new Set<string>();
  const walk = (id: string | undefined, depth: number): TreeRow[] =>
    childrenOf(id).flatMap((row) => {
      if (seen.has(row.id)) return [];
      seen.add(row.id);
      const hasChildren = childrenOf(row.id).some((c) => c.id !== row.id);
      const children = collapsed.includes(row.id) ? [] : walk(row.id, depth + 1);
      return [{ ...row, depth, hasChildren }, ...children];
    });
  return walk(undefined, 0);
};

const PAGE_SIZE = 100;

export default function DepartmentManagerPage() {
  const list = useTableList<FilterDepartmentDto>({}, [], PAGE_SIZE);
  const { data, total, isLoading, error, refetch } = usePaginationDepartment(list.params);
  const { data: companies } = useSelectBoxCompany();
  const { data: branches } = useSelectBoxBranch();
  const { data: departments } = useSelectBoxDepartment();
  const { onToggleStatus } = useToggleDepartmentStatus();
  const [form, setForm] = useState<{ id?: string; parentId?: string } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<string[]>([]);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm phòng ban
    </Button>
  );

  const excelColumns: ExcelColumn<DepartmentDto>[] = [
    { key: "code", header: "Mã phòng ban", sampleValue: "PB001" },
    { key: "name", header: "Tên phòng ban", sampleValue: "Phòng Công nghệ thông tin" },
    {
      key: "companyCode",
      header: "Mã công ty",
      sampleValue: "CT001",
      exportFormatter: (_, row) => companies?.find((c) => c.id === row.companyId)?.code,
    },
    {
      key: "branchCode",
      header: "Mã chi nhánh",
      sampleValue: "CN001",
      exportFormatter: (_, row) => branches?.find((b) => b.id === row.branchId)?.code,
    },
    {
      key: "parentDepartmentCode",
      header: "Mã phòng ban cha",
      sampleValue: "",
      exportFormatter: (_, row) =>
        departments?.find((d) => d.id === row.parentDepartmentId)?.code,
    },
    { key: "description", header: "Mô tả", sampleValue: "Vận hành hệ thống CNTT" },
  ];

  const filterFields: FilterField[] = [
    { key: "name", label: "Tên phòng ban", type: "search", placeholder: "Tìm tên phòng ban" },
    { key: "companyId", label: "Công ty", type: "select", options: toOptions(companies) },
    { key: "branchId", label: "Chi nhánh", type: "select", options: toOptions(branches) },
    { key: "code", label: "Mã", type: "text", placeholder: "Nhập mã phòng ban" },
    activeFilterField,
  ];

  const columns: TableColumn<TreeRow>[] = [
    {
      field: "name",
      header: "Phòng ban",
      width: 260,
      body: (row) => {
        const closed = collapsed.includes(row.id);
        return (
          <span className="flex items-center gap-1.5" style={{ paddingLeft: row.depth * 24 }}>
            {row.hasChildren ? (
              <button
                type="button"
                aria-label={closed ? `Mở ${row.name}` : `Thu gọn ${row.name}`}
                aria-expanded={!closed}
                onClick={(e) => {
                  e.stopPropagation();
                  setCollapsed((prev) =>
                    closed ? prev.filter((id) => id !== row.id) : [...prev, row.id],
                  );
                }}
                className="grid size-5 shrink-0 place-items-center rounded-sm text-muted-foreground hover:bg-muted"
              >
                <ChevronDown className={cn("size-3.5", closed && "-rotate-90")} />
              </button>
            ) : (
              <span className="size-5 shrink-0" />
            )}
            <Network className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium">{row.name}</span>
          </span>
        );
      },
    },
    { field: "code", header: "Mã", width: 90, mono: true },
    {
      field: "branchId",
      header: "Chi nhánh",
      width: 140,
      body: (row) => branches?.find((b) => b.id === row.branchId)?.name ?? "Tất cả",
    },
    { field: "description", header: "Mô tả", width: 260 },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`phòng ban ${row.name}`}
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
            fileKey="phong_ban"
            importEndpoint={API_ENDPOINTS.DEPARTMENT.IMPORT_EXCEL}
            onImported={refetch}
          />
          {addButton}
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="department"
        unit="phòng ban"
        data={toTree(data, collapsed)}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        rowActions={[
          { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setDetailId(row.id) },
          {
            key: "add-child",
            label: "Thêm phòng ban con",
            icon: Plus,
            onClick: (row) => setForm({ parentId: row.id }),
          },
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => setForm({ id: row.id }),
          },
        ]}
        empty={{ icon: Network, action: addButton }}
      />

      {form && (
        <DepartmentFormDialog
          id={form.id}
          parentId={form.parentId}
          onClose={() => setForm(null)}
        />
      )}
      {detailId && (
        <DepartmentDetailPanel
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
