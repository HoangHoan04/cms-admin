import { EmptyState } from "@/components/common/EmptyState";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import { RoleBadges } from "@/components/common/RoleBadges";
import { SelectBox } from "@/components/common/SelectBox";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import type { EmployeeSelectDto } from "@/dto";
import { useSelectBoxEmployee } from "@/hooks/employee";
import {
  useAssignRoleToUser,
  useLoadRoleTreeNodeByEmployee,
  useRemoveRoleFromUser,
  useSelectBoxRole,
} from "@/hooks/role";
import { Users } from "lucide-react";
import { useState } from "react";
import PermissionMatrix from "./PermissionMatrix";
import SplitList from "./SplitList";

export default function EmployeePermission() {
  const { data: employees = [], isLoading } = useSelectBoxEmployee();
  const [pickedId, setPickedId] = useState<string>();
  const active = employees.find((e) => e.id === pickedId) ?? employees[0];
  const {
    treeNode,
    lstChecked,
    lstRoleId,
    isLoading: loadingTree,
    refetch,
  } = useLoadRoleTreeNodeByEmployee(active?.id);

  if (!isLoading && !employees.length) {
    return <EmptyState icon={Users} title="Chưa có nhân viên nào" className="h-full" />;
  }

  return (
    <SplitList
      label="Nhân viên"
      activeId={active?.id}
      onSelect={setPickedId}
      items={employees.map((e) => ({
        id: e.id,
        label: e.fullName,
        icon: <PersonAvatar name={e.fullName} />,
      }))}
    >
      {active && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border px-5 py-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">{active.fullName}</h2>
            <p className="text-xs text-muted-foreground">
              Quyền được cộng dồn từ các vai trò đã gán, chỉ xem tại đây.
            </p>
          </div>
          <RoleBadges employeeId={active.id} />
          <ChangeRoles
            key={`${active.id}-${lstRoleId.join()}`}
            employee={active}
            current={lstRoleId}
            onSaved={refetch}
          />
        </div>
      )}
      {loadingTree || isLoading ? (
        <div className="grid flex-1 place-items-center">
          <Spinner className="size-5 text-muted-foreground" />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto">
          <PermissionMatrix tree={treeNode} checked={lstChecked} />
        </div>
      )}
    </SplitList>
  );
}

function ChangeRoles({
  employee,
  current,
  onSaved,
}: {
  employee: EmployeeSelectDto;
  current: string[];
  onSaved: () => unknown;
}) {
  const { data: roles } = useSelectBoxRole();
  const { onAssignRole, isLoading: assigning } = useAssignRoleToUser();
  const { onRemoveRole, isLoading: removing } = useRemoveRoleFromUser();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(current);

  const added = picked.filter((id) => !current.includes(id));
  const removed = current.filter((id) => !picked.includes(id));

  const save = async () => {
    const lstEmployeeId = [employee.id];
    try {
      for (const roleId of added) await onAssignRole({ roleId, lstEmployeeId });
      for (const roleId of removed) await onRemoveRole({ roleId, lstEmployeeId });
      setOpen(false);
    } catch {
      // Hook gọi API đã báo lỗi
    } finally {
      await onSaved();
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">Đổi vai trò</Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <SelectBox
          multiple
          label="Vai trò"
          placeholder="Chọn vai trò"
          options={roles?.map((r) => ({ value: r.id, label: r.name })) ?? []}
          value={picked}
          onChange={(v) => setPicked(v as string[])}
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Huỷ
          </Button>
          <Button
            size="sm"
            disabled={(!added.length && !removed.length) || assigning || removing}
            onClick={() => void save()}
          >
            Lưu
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
