import LoadingScreen from "@/components/common/LoadingScreen";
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
import { useLoadRoleTreeNode, useSelectBoxRole, useUpdatePermission } from "@/hooks/role";
import { Loader2, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PermissionTree from "../PermissionTree";

const isSameStringArray = (a: string[], b: string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

export default function PermissionRole() {
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [hasChanged, setHasChanged] = useState(false);
  const anchorRef = useComboboxAnchor();

  const { data: roles, isLoading: loadingRoles } = useSelectBoxRole();
  const {
    treeNode,
    lstChecked,
    isLoading: loadingTree,
    refetch: refetchTree,
  } = useLoadRoleTreeNode(selectedRoleId || null);

  const { onUpdatePermission, isLoading: saving } = useUpdatePermission();

  useEffect(() => {
    const nextChecked = lstChecked.length > 0 ? lstChecked : [];
    setCheckedKeys((prev) => (isSameStringArray(prev, nextChecked) ? prev : nextChecked));
    setHasChanged((prev) => (prev ? false : prev));
  }, [lstChecked]);

  const handleChange = (keys: string[]) => {
    setCheckedKeys(keys);
    setHasChanged(true);
  };

  const handleSave = async () => {
    if (!selectedRoleId) return;
    await onUpdatePermission({
      roleId: selectedRoleId,
      lstChecked: checkedKeys,
    });
    setHasChanged(false);
    refetchTree();
  };

  const selectedRole = useMemo(
    () => roles?.find((r) => r.id === selectedRoleId),
    [roles, selectedRoleId],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium whitespace-nowrap text-foreground/80">
            Chọn vai trò
          </label>
          {loadingRoles ? (
            <LoadingScreen />
          ) : (
            <Combobox
              value={selectedRoleId}
              onValueChange={(val) => {
                setSelectedRoleId(val ?? "");
                setCheckedKeys([]);
                setHasChanged(false);
              }}
            >
              <div ref={anchorRef} className="w-75">
                <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50">
                  <ComboboxValue placeholder="Chọn vai trò...">
                    {selectedRole
                      ? `${selectedRole.name} (${selectedRole.code})`
                      : "Chọn vai trò..."}
                  </ComboboxValue>
                </ComboboxTrigger>
              </div>
              <ComboboxContent anchor={anchorRef} className="min-w-0 w-[--anchor-width]">
                <ComboboxList>
                  {roles && roles.length > 0 ? (
                    roles.map((role) => (
                      <ComboboxItem key={role.id} value={role.id}>
                        {role.name} ({role.code})
                      </ComboboxItem>
                    ))
                  ) : (
                    <ComboboxItem value="" disabled>
                      Không có vai trò nào
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          )}
        </div>

        <Button
          onClick={handleSave}
          disabled={!selectedRoleId || !hasChanged || saving || loadingTree}
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>

      {!selectedRoleId ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          Vui lòng chọn một vai trò để xem và chỉnh sửa phân quyền
        </div>
      ) : loadingTree ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="rounded-lg border bg-card p-4">
          <div className="mb-3 flex items-center justify-between border-b pb-2">
            <h3 className="text-sm font-semibold text-foreground">
              Phân quyền cho: {selectedRole?.name}
            </h3>
            <span className="text-xs text-muted-foreground">
              Đã chọn: {checkedKeys.length} quyền
            </span>
          </div>
          <PermissionTree treeNode={treeNode} checkedKeys={checkedKeys} onChange={handleChange} />
        </div>
      )}
    </div>
  );
}
