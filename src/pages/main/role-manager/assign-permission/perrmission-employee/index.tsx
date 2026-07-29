import LoadingScreen from "@/components/common/LoadingScreen";
import { Badge } from "@/components/ui/badge";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import type { RoleSelectDto } from "@/dto/role.dto";
import { useEmployeeRolesQuery, useSelectBoxEmployee } from "@/hooks/employee";
import { useSelectBoxRole } from "@/hooks/role";
import { Loader2, ShieldCheck, User } from "lucide-react";
import { useMemo, useState } from "react";
import PermissionTree from "../PermissionTree";

export default function PermissionEmployee() {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const anchorRef = useComboboxAnchor();

  const { data: rolesData } = useSelectBoxRole();
  const { data: employees, isLoading: loadingEmployees } = useSelectBoxEmployee();
  const { data: roleData, isLoading: loadingRoleData } = useEmployeeRolesQuery(selectedEmployeeId);

  const rolesList = useMemo(() => {
    if (!rolesData) return [];
    return Array.isArray(rolesData) ? rolesData : (rolesData as any).data || [];
  }, [rolesData]);

  const employeeRoles = useMemo(() => {
    if (!roleData?.lstRoleId || !rolesList.length) return [];
    const roleMap = new Map<string, RoleSelectDto>(rolesList.map((r: RoleSelectDto) => [r.id, r]));
    return roleData.lstRoleId.map((id) => roleMap.get(id)).filter((r): r is RoleSelectDto => !!r);
  }, [roleData?.lstRoleId, rolesList]);

  const selectedEmployee = useMemo(() => {
    if (!employees) return null;
    return employees.find((e) => e.id === selectedEmployeeId) || null;
  }, [employees, selectedEmployeeId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium whitespace-nowrap text-foreground/80">
          Chọn nhân viên
        </label>

        {loadingEmployees ? (
          <div className="flex h-9 w-87.5 items-center gap-2 rounded-md border border-input px-3 text-sm text-muted-foreground">
            <LoadingScreen />
          </div>
        ) : (
          <Combobox
            value={selectedEmployeeId}
            onValueChange={(val) => setSelectedEmployeeId(val ?? "")}
          >
            <div ref={anchorRef} className="w-87.5">
              <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50">
                <ComboboxValue placeholder="Chọn nhân viên...">
                  {selectedEmployee
                    ? `${selectedEmployee.fullName} (${selectedEmployee.code})`
                    : "Chọn nhân viên..."}
                </ComboboxValue>
              </ComboboxTrigger>
            </div>

            <ComboboxContent anchor={anchorRef} className="min-w-0 w-[--anchor-width]">
              <ComboboxList>
                {employees && employees.length > 0 ? (
                  employees.map((emp) => (
                    <ComboboxItem key={emp.id} value={emp.id}>
                      {emp.fullName} ({emp.code})
                    </ComboboxItem>
                  ))
                ) : (
                  <ComboboxItem value="" disabled>
                    Không có nhân viên nào
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        )}
      </div>

      {!selectedEmployeeId ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          Vui lòng chọn một nhân viên để xem phân quyền
        </div>
      ) : loadingRoleData ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex items-center gap-2 border-b pb-2">
              <User className="size-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">
                {selectedEmployee?.fullName}
              </h3>
              <span className="text-xs text-muted-foreground">({selectedEmployee?.code})</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground/80">Vai trò đã gán</span>
              </div>

              {employeeRoles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {employeeRoles.map((role) => (
                    <Badge key={role.id} variant="secondary">
                      {role.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nhân viên này chưa được gán vai trò nào
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="mb-3 border-b pb-2">
              <h3 className="text-sm font-semibold text-foreground">Quyền được cấp</h3>
            </div>

            {roleData?.treeNode && roleData.treeNode.length > 0 ? (
              <PermissionTree
                treeNode={roleData.treeNode}
                checkedKeys={roleData.lstChecked || []}
                onChange={() => {}}
                disabled
              />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Không có dữ liệu phân quyền
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
