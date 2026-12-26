import { ROUTES } from "@/common/constants";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { PersonCell } from "@/components/common/PersonAvatar";
import { SelectBox } from "@/components/common/SelectBox";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import {
  useAssignRoleToUser,
  useEmployeeByRole,
  useEmployeeNotInRole,
  useRemoveRoleFromUser,
  useRoleDetail,
} from "@/hooks/role";
import { Users } from "lucide-react";
import { useState } from "react";

const fullPath = ROUTES.MAIN.ROLE_MANAGER.children.ROLE_LIST.children.LIST_ROLE_EMPLOYEE.path;

/** Thêm và gỡ nhân viên của một vai trò */
export function RoleEmployees({ roleId }: { roleId: string }) {
  const { data: assigned, refetch: refetchAssigned } = useEmployeeByRole(roleId);
  const { data: available, isLoading, refetch: refetchAvailable } = useEmployeeNotInRole(roleId);
  const { onAssignRole, isLoading: assigning } = useAssignRoleToUser();
  const { onRemoveRole, isLoading: removing } = useRemoveRoleFromUser();
  const [picked, setPicked] = useState<string>();

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      setPicked(undefined);
      await Promise.all([refetchAssigned(), refetchAvailable()]);
    } catch {
      // Hook gọi API đã báo lỗi
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-5">
      <Field label="Thêm nhân viên">
        <div className="flex gap-2">
          <SelectBox
            label="Nhân viên"
            placeholder="Chọn nhân viên"
            loading={isLoading}
            options={available.map((e) => ({
              value: e.id,
              label: e.fullName,
              description: [e.code, e.position].filter(Boolean).join(", "),
            }))}
            value={picked}
            onChange={(v) => setPicked(v as string)}
          />
          <Button
            className="h-9"
            disabled={!picked || assigning}
            onClick={() =>
              picked && void run(() => onAssignRole({ roleId, lstEmployeeId: [picked] }))
            }
          >
            Thêm
          </Button>
        </div>
      </Field>

      {assigned.length ? (
        <section>
          <h3 className="mb-1 font-semibold">Đang có vai trò này, {assigned.length}</h3>
          <ul>
            {assigned.map((e) => (
              <li
                key={e.id}
                className="flex min-h-12 items-center gap-2 border-b border-border py-1.5"
              >
                <PersonCell name={e.fullName} sub={e.position || e.code} />
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  disabled={removing}
                  onClick={() => void run(() => onRemoveRole({ roleId, lstEmployeeId: [e.id] }))}
                >
                  Gỡ
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <EmptyState
          icon={Users}
          title="Chưa ai có vai trò này"
          description="Chọn nhân viên ở trên để gán vai trò."
        />
      )}
    </div>
  );
}

export default function RoleEmployeesPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, isLoading } = useRoleDetail(id);
  return (
    <DetailPanel
      open
      onClose={onClose}
      title={data?.name ?? "Vai trò"}
      fullPath={fullPath.replace(":id", id)}
      loading={isLoading}
    >
      <RoleEmployees roleId={id} />
    </DetailPanel>
  );
}
