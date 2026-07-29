import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import type { EmployeeSelectDto } from "@/dto";
import {
  useAssignRoleToUser,
  useEmployeeByRole,
  useEmployeeNotInRole,
  useRemoveRoleFromUser,
  useRoleDetail,
} from "@/hooks/role";
import { useRouter } from "@/routes/hooks/use-router";
import { ArrowLeft, Loader2, PlusCircle, UserX, Users } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

export default function RoleEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const anchorRef = useComboboxAnchor();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");

  const { data: role, isLoading: loadingRole } = useRoleDetail(id);
  const {
    data: assignedEmployees,
    isLoading: loadingAssigned,
    refetch: refetchAssigned,
  } = useEmployeeByRole(id);
  const {
    data: availableEmployees,
    isLoading: loadingAvailable,
    refetch: refetchAvailable,
  } = useEmployeeNotInRole(id);
  const { onAssignRole, isLoading: assigning } = useAssignRoleToUser();
  const { onRemoveRole, isLoading: removing } = useRemoveRoleFromUser();

  const handleAddEmployee = async () => {
    if (!selectedEmployeeId || !id) return;
    await onAssignRole({ roleId: id, lstEmployeeId: [selectedEmployeeId] });
    setSelectedEmployeeId("");
    refetchAssigned();
    refetchAvailable();
  };

  const handleRemoveEmployee = async (employeeId: string) => {
    if (!id) return;
    await onRemoveRole({ roleId: id, lstEmployeeId: [employeeId] });
    refetchAssigned();
    refetchAvailable();
  };

  const selectedEmployee = (availableEmployees as EmployeeSelectDto[])?.find(
    (e) => e.id === selectedEmployeeId,
  );

  const isLoading = loadingRole || loadingAssigned || loadingAvailable;
  const isSaving = assigning || removing;

  return (
    <BaseView isLoading={isLoading}>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold">Quản lý nhân viên - {role?.name}</h2>
            {role?.code && <p className="text-sm text-muted-foreground">Mã: {role.code}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border bg-card p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <Users className="size-4" />
              Nhân viên đã gán ({(assignedEmployees as EmployeeSelectDto[])?.length || 0})
            </h3>
            {(assignedEmployees as EmployeeSelectDto[])?.length > 0 ? (
              <div className="space-y-2">
                {(assignedEmployees as EmployeeSelectDto[]).map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium">{emp.fullName}</p>
                      <p className="text-xs text-muted-foreground">{emp.code}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleRemoveEmployee(emp.id)}
                      disabled={isSaving}
                    >
                      <UserX className="size-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Chưa có nhân viên nào được gán vai trò này
              </p>
            )}
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <PlusCircle className="size-4" />
              Thêm nhân viên
            </h3>
            <div className="space-y-3">
              <Combobox
                value={selectedEmployeeId}
                onValueChange={(val) => setSelectedEmployeeId(val ?? "")}
              >
                <div ref={anchorRef}>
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
                    {(availableEmployees as EmployeeSelectDto[])?.length > 0 ? (
                      (availableEmployees as EmployeeSelectDto[]).map((emp) => (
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

              <Button
                onClick={handleAddEmployee}
                disabled={!selectedEmployeeId || isSaving}
                className="w-full"
              >
                {assigning ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <PlusCircle className="size-4" />
                )}
                {assigning ? "Đang thêm..." : "Thêm vào vai trò"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </BaseView>
  );
}
