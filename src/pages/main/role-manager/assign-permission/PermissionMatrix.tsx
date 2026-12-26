import { matchesText } from "@/common/helpers";
import { Checkbox } from "@/components/ui/checkbox";
import type { TreeNode } from "@/dto";
import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

/** Quyền có cột riêng. Các quyền còn lại gom vào cột "Khác" kèm tên. */
const COLUMNS = [
  { code: "View", label: "Xem" },
  { code: "Create", label: "Thêm" },
  { code: "Edit", label: "Sửa" },
  { code: "Delete", label: "Xoá" },
  { code: "Approved", label: "Duyệt" },
  { code: "Export", label: "Xuất" },
];

const leavesOf = (node: TreeNode): TreeNode[] =>
  node.children?.length ? node.children.flatMap(leavesOf) : [node];

const allNodes = (nodes: TreeNode[]): TreeNode[] =>
  nodes.flatMap((n) => [n, ...allNodes(n.children ?? [])]);

/** Khoá của nhóm được tính là chọn khi mọi quyền bên trong đều được chọn */
const withParents = (tree: TreeNode[], leaves: Set<string>) =>
  allNodes(tree)
    .filter((n) => leavesOf(n).every((leaf) => leaves.has(leaf.key)))
    .map((n) => n.key);

interface PermissionMatrixProps {
  tree: TreeNode[];
  checked: string[];
  /** Không truyền thì chỉ xem */
  onChange?: (keys: string[]) => void;
  query?: string;
}

export default function PermissionMatrix({
  tree,
  checked,
  onChange,
  query = "",
}: PermissionMatrixProps) {
  const checkedSet = new Set(checked);

  const setMany = (nodes: TreeNode[], on: boolean) => {
    const leaves = new Set(
      tree.flatMap(leavesOf).flatMap((leaf) => (checkedSet.has(leaf.key) ? leaf.key : [])),
    );
    nodes.forEach((n) => (on ? leaves.add(n.key) : leaves.delete(n.key)));
    onChange?.(withParents(tree, leaves));
  };

  const cell = (feature: TreeNode, action: TreeNode) => {
    const on = checkedSet.has(action.key);
    if (!onChange) {
      return on ? (
        <Check className="mx-auto size-4 text-primary" aria-label="Có quyền" />
      ) : (
        <Minus className="mx-auto size-3.5 text-line-strong" aria-label="Không có quyền" />
      );
    }
    return (
      <Checkbox
        className="mx-auto"
        checked={on}
        aria-label={`${feature.title}: ${action.title}`}
        onCheckedChange={(next) => setMany([action], next === true)}
      />
    );
  };

  const groups = tree
    .map((group) => ({
      ...group,
      children: (group.children ?? []).filter((f) => matchesText(query, f.title, group.title)),
    }))
    .filter((g) => g.children.length);

  if (!groups.length) {
    return (
      <p className="py-16 text-center text-muted-foreground">
        {query ? "Không có chức năng nào khớp" : "Không có dữ liệu phân quyền"}
      </p>
    );
  }

  return (
    <table className="w-full min-w-[760px] table-fixed border-collapse">
      <colgroup>
        <col style={{ width: 210 }} />
        {COLUMNS.map((c) => (
          <col key={c.code} style={{ width: 62 }} />
        ))}
        <col style={{ width: 230 }} />
      </colgroup>
      <thead className="sticky top-0 z-10">
        <tr className="h-[34px] bg-surface-2 text-xs text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]">
          <th className="pl-5 text-left font-medium">Chức năng</th>
          {COLUMNS.map((c) => (
            <th key={c.code} className="text-center font-medium">
              {c.label}
            </th>
          ))}
          <th className="pr-5 pl-3 text-left font-medium">Khác</th>
        </tr>
      </thead>
      {groups.map((group) => {
        const leaves = leavesOf(group);
        const full = leaves.every((l) => checkedSet.has(l.key));
        return (
          <tbody key={group.key}>
            <tr className="h-[35px] border-b border-border">
              <td colSpan={COLUMNS.length + 1} className="pl-5 font-semibold">
                {group.title}
              </td>
              <td className="pr-5 text-right">
                {onChange && (
                  <button
                    type="button"
                    onClick={() => setMany(leaves, !full)}
                    className="text-xs font-medium text-brand-ink hover:underline"
                  >
                    {full ? "Bỏ hết" : "Chọn hết"}
                  </button>
                )}
              </td>
            </tr>
            {group.children.map((feature) => {
              const actions = leavesOf(feature);
              const others = actions.filter((a) => !COLUMNS.some((c) => c.code === a.code));
              return (
                <tr key={feature.key} className="border-b border-border hover:bg-surface-2">
                  <td className="truncate py-2 pl-9">{feature.title}</td>
                  {COLUMNS.map((c) => {
                    const action = actions.find((a) => a.code === c.code);
                    return (
                      <td key={c.code} className="text-center">
                        {action && cell(feature, action)}
                      </td>
                    );
                  })}
                  <td className="py-2 pr-5 pl-3">
                    <span className="flex flex-wrap gap-x-3 gap-y-1.5">
                      {others.map((a) => {
                        const on = checkedSet.has(a.key);
                        return (
                          <label
                            key={a.key}
                            className={cn(
                              "flex items-center gap-1.5 text-xs text-ink-2",
                              onChange && "cursor-pointer",
                            )}
                          >
                            <span className="[&>*]:m-0">{cell(feature, a)}</span>
                            <span className={cn(!onChange && !on && "text-muted-foreground")}>
                              {a.title}
                            </span>
                          </label>
                        );
                      })}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        );
      })}
    </table>
  );
}
