import { ROUTES } from "@/common/constants";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { FilterRoleDto, RoleDto } from "@/dto";
import { useCanOpen } from "@/hooks/permission";
import { usePaginationRole, useToggleRoleStatus } from "@/hooks/role";
import { useTableList } from "@/hooks/table-list";
import { KeyRound, Pencil, Plus, Shield, Users } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RoleEmployeesPanel from "./RoleEmployeesPanel";
import RoleFormDialog from "./RoleFormDialog";

const permissionPath = ROUTES.MAIN.ROLE_MANAGER.children.ASSIGN_PERMISSION.path;
const MAX_AVATARS = 3;

const filterFields: FilterField[] = [
  { key: "name", label: "Tên vai trò", type: "search", placeholder: "Tìm tên vai trò" },
  { key: "code", label: "Mã", type: "text", placeholder: "Nhập mã vai trò" },
  activeFilterField,
];

export default function RoleListPage() {
  const navigate = useNavigate();
  const canAssign = useCanOpen()(permissionPath);
  const list = useTableList<FilterRoleDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationRole(list.params);
  const { onToggleStatus } = useToggleRoleStatus();
  const [form, setForm] = useState<{ id?: string } | null>(null);
  const [employeesOf, setEmployeesOf] = useState<string | null>(null);

  const addButton = (
    <Button onClick={() => setForm({})}>
      <Plus />
      Tạo vai trò
    </Button>
  );

  const columns: TableColumn<RoleDto>[] = [
    {
      field: "name",
      header: "Vai trò",
      width: 230,
      body: (row) => (
        <span className="flex items-center gap-2.5">
          <Shield className="size-4 shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{row.name}</span>
            <span className="truncate text-xs text-muted-foreground">{row.code}</span>
          </span>
        </span>
      ),
    },
    { field: "description", header: "Mô tả", width: 320 },
    {
      field: "employees",
      header: "Nhân viên",
      width: 140,
      body: ({ employees = [] }) =>
        employees.length ? (
          <span className="flex items-center gap-2">
            <span className="flex -space-x-1.5">
              {employees.slice(0, MAX_AVATARS).map((e) => (
                <PersonAvatar key={e.id} name={e.fullName} className="ring-2 ring-background" />
              ))}
            </span>
            {employees.length}
          </span>
        ) : (
          <span className="text-muted-foreground">Chưa có</span>
        ),
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`vai trò ${row.name}`}
          offMessage="Nhân viên đang có vai trò này sẽ mất các quyền của vai trò."
          onToggle={() => onToggleStatus({ id: row.id })}
        />
      ),
    },
  ];

  return (
    <BaseView actions={addButton}>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="role"
        unit="vai trò"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setEmployeesOf(row.id)}
        isActiveRow={(row) => row.id === employeesOf}
        rowActions={[
          {
            key: "permission",
            label: "Phân quyền",
            icon: KeyRound,
            primary: true,
            visible: () => canAssign,
            onClick: (row) => navigate(`${permissionPath}?role=${row.id}`),
          },
          {
            key: "employees",
            label: "Nhân viên có vai trò",
            icon: Users,
            onClick: (row) => setEmployeesOf(row.id),
          },
          { key: "edit", label: "Chỉnh sửa", icon: Pencil, onClick: (row) => setForm(row) },
        ]}
        empty={{ icon: Shield, action: addButton }}
      />
      {form && <RoleFormDialog id={form.id} onClose={() => setForm(null)} />}
      {employeesOf && (
        <RoleEmployeesPanel id={employeesOf} onClose={() => setEmployeesOf(null)} />
      )}
    </BaseView>
  );
}
