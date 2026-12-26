import { EmptyState } from "@/components/common/EmptyState";
import { HeaderActions } from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import { SearchBox } from "@/components/layout/FilterCustom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { RoleDto, TreeNode } from "@/dto";
import { useLoadRoleTreeNode, usePaginationRole, useUpdatePermission } from "@/hooks/role";
import { Shield } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PermissionMatrix from "./PermissionMatrix";
import SplitList from "./SplitList";

const ALL_ROLES = { skip: 0, take: 200, where: { isDeleted: false } };

const difference = (a: string[], b: string[]) => {
  const setA = new Set(a);
  const setB = new Set(b);
  return a.filter((k) => !setB.has(k)).length + b.filter((k) => !setA.has(k)).length;
};

export default function RolePermission() {
  const confirm = useConfirm();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: roles, isLoading } = usePaginationRole(ALL_ROLES);
  const [dirty, setDirty] = useState(false);

  const active = roles.find((r) => r.id === searchParams.get("role")) ?? roles[0];
  const { treeNode, lstChecked, isLoading: loadingTree, refetch } = useLoadRoleTreeNode(active?.id);

  const select = (id: string) => {
    const go = () => {
      setDirty(false);
      setSearchParams({ role: id }, { replace: true });
    };
    if (!dirty) return go();
    confirm({
      title: "Bỏ các thay đổi chưa lưu?",
      message: `Quyền của vai trò ${active?.name} sẽ trở về như trước khi sửa.`,
      confirmText: "Bỏ thay đổi",
      destructive: true,
      onConfirm: go,
    });
  };

  if (!isLoading && !roles.length) {
    return <EmptyState icon={Shield} title="Chưa có vai trò nào" className="h-full" />;
  }

  return (
    <SplitList
      label="Vai trò"
      activeId={active?.id}
      onSelect={select}
      items={roles.map((r) => ({
        id: r.id,
        label: r.name,
        icon: <Shield className="size-4 shrink-0" />,
        count: r.employees?.length,
      }))}
    >
      {active && !loadingTree && treeNode.length ? (
        <Editor
          key={`${active.id}-${lstChecked.join()}`}
          role={active}
          tree={treeNode}
          saved={lstChecked}
          onDirty={setDirty}
          onSaved={refetch}
        />
      ) : (
        <div className="grid flex-1 place-items-center">
          <Spinner className="size-5 text-muted-foreground" />
        </div>
      )}
    </SplitList>
  );
}

function Editor({
  role,
  tree,
  saved,
  onDirty,
  onSaved,
}: {
  role: RoleDto;
  tree: TreeNode[];
  saved: string[];
  onDirty: (dirty: boolean) => void;
  onSaved: () => unknown;
}) {
  const [checked, setChecked] = useState(saved);
  const [query, setQuery] = useState("");
  const { onUpdatePermission, isLoading: saving } = useUpdatePermission();
  const changes = difference(checked, saved);

  const change = (next: string[]) => {
    setChecked(next);
    onDirty(difference(next, saved) > 0);
  };

  const handleSave = async () => {
    try {
      await onUpdatePermission({ roleId: role.id, lstChecked: checked });
      onDirty(false);
      await onSaved();
    } catch {
      // Hook gọi API đã báo lỗi, giữ các ô đã chọn để lưu lại
    }
  };

  return (
    <>
      {changes > 0 && (
        <HeaderActions>
          <span className="text-warn max-sm:hidden">Có thay đổi chưa lưu</span>
          <Button variant="outline" disabled={saving} onClick={() => change(saved)}>
            Hoàn tác
          </Button>
          <Button disabled={saving} onClick={() => void handleSave()}>
            {saving && <Spinner />}
            Lưu thay đổi
          </Button>
        </HeaderActions>
      )}
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border px-5 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{role.name}</h2>
          {role.description && (
            <p className="truncate text-xs text-muted-foreground">{role.description}</p>
          )}
        </div>
        <SearchBox value={query} placeholder="Tìm chức năng" onChange={setQuery} />
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <PermissionMatrix tree={tree} checked={checked} query={query} onChange={change} />
      </div>
    </>
  );
}
