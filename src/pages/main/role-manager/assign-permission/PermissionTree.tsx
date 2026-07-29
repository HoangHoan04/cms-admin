"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { TreeNode } from "@/dto";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

function collectDescendantKeys(nodes: TreeNode[]): string[] {
  const keys: string[] = [];
  for (const node of nodes) {
    if (node.children) {
      keys.push(...collectDescendantKeys(node.children));
    }
    keys.push(node.key);
  }
  return keys;
}

function findNode(nodes: TreeNode[], key: string): TreeNode | null {
  for (const node of nodes) {
    if (node.key === key) return node;
    if (node.children) {
      const found = findNode(node.children, key);
      if (found) return found;
    }
  }
  return null;
}

function getParentKey(key: string): string | null {
  const parts = key.split("_");
  if (parts.length <= 1) return null;
  parts.pop();
  return parts.join("_");
}

const PALETTE = [
  {
    dot: "bg-blue-500",
    headerBg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-900",
    ring: "ring-blue-300 dark:ring-blue-800",
    text: "text-blue-700 dark:text-blue-300",
    badge: "bg-blue-600 text-white",
    itemChecked: "bg-blue-100/80 dark:bg-blue-900/40",
    checkbox: "data-checked:bg-blue-600 data-checked:border-blue-600",
  },
  {
    dot: "bg-violet-500",
    headerBg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-900",
    ring: "ring-violet-300 dark:ring-violet-800",
    text: "text-violet-700 dark:text-violet-300",
    badge: "bg-violet-600 text-white",
    itemChecked: "bg-violet-100/80 dark:bg-violet-900/40",
    checkbox: "data-checked:bg-violet-600 data-checked:border-violet-600",
  },
  {
    dot: "bg-emerald-500",
    headerBg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-900",
    ring: "ring-emerald-300 dark:ring-emerald-800",
    text: "text-emerald-700 dark:text-emerald-300",
    badge: "bg-emerald-600 text-white",
    itemChecked: "bg-emerald-100/80 dark:bg-emerald-900/40",
    checkbox: "data-checked:bg-emerald-600 data-checked:border-emerald-600",
  },
  {
    dot: "bg-amber-500",
    headerBg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-900",
    ring: "ring-amber-300 dark:ring-amber-800",
    text: "text-amber-700 dark:text-amber-300",
    badge: "bg-amber-600 text-white",
    itemChecked: "bg-amber-100/80 dark:bg-amber-900/40",
    checkbox: "data-checked:bg-amber-600 data-checked:border-amber-600",
  },
  {
    dot: "bg-rose-500",
    headerBg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-900",
    ring: "ring-rose-300 dark:ring-rose-800",
    text: "text-rose-700 dark:text-rose-300",
    badge: "bg-rose-600 text-white",
    itemChecked: "bg-rose-100/80 dark:bg-rose-900/40",
    checkbox: "data-checked:bg-rose-600 data-checked:border-rose-600",
  },
  {
    dot: "bg-cyan-500",
    headerBg: "bg-cyan-50 dark:bg-cyan-950/30",
    border: "border-cyan-200 dark:border-cyan-900",
    ring: "ring-cyan-300 dark:ring-cyan-800",
    text: "text-cyan-700 dark:text-cyan-300",
    badge: "bg-cyan-600 text-white",
    itemChecked: "bg-cyan-100/80 dark:bg-cyan-900/40",
    checkbox: "data-checked:bg-cyan-600 data-checked:border-cyan-600",
  },
  {
    dot: "bg-indigo-500",
    headerBg: "bg-indigo-50 dark:bg-indigo-950/30",
    border: "border-indigo-200 dark:border-indigo-900",
    ring: "ring-indigo-300 dark:ring-indigo-800",
    text: "text-indigo-700 dark:text-indigo-300",
    badge: "bg-indigo-600 text-white",
    itemChecked: "bg-indigo-100/80 dark:bg-indigo-900/40",
    checkbox: "data-checked:bg-indigo-600 data-checked:border-indigo-600",
  },
  {
    dot: "bg-orange-500",
    headerBg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-200 dark:border-orange-900",
    ring: "ring-orange-300 dark:ring-orange-800",
    text: "text-orange-700 dark:text-orange-300",
    badge: "bg-orange-600 text-white",
    itemChecked: "bg-orange-100/80 dark:bg-orange-900/40",
    checkbox: "data-checked:bg-orange-600 data-checked:border-orange-600",
  },
];

export default function PermissionTree({
  treeNode,
  checkedKeys,
  onChange,
  disabled = false,
}: {
  treeNode: TreeNode[];
  checkedKeys: string[];
  onChange: (keys: string[]) => void;
  disabled?: boolean;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const s = new Set<string>();
    for (const node of treeNode) {
      s.add(node.key);
      if (node.children) {
        for (const child of node.children) s.add(child.key);
      }
    }
    return s;
  });

  const checkedSet = new Set(checkedKeys);

  function isIndeterminate(key: string): boolean {
    const node = findNode(treeNode, key);
    if (!node || !node.children || node.children.length === 0) return false;
    const childKeys = collectDescendantKeys(node.children);
    const checkedCount = childKeys.filter((k) => checkedSet.has(k)).length;
    return checkedCount > 0 && checkedCount < childKeys.length;
  }

  function toggleExpand(key: string) {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  }

  function toggle(key: string) {
    const node = findNode(treeNode, key);
    if (!node) return;

    const newChecked = new Set(checkedSet);
    const isCurrentlyChecked = newChecked.has(key);
    const childKeys = node.children ? collectDescendantKeys(node.children) : [];

    if (isCurrentlyChecked) {
      newChecked.delete(key);
      for (const ck of childKeys) {
        newChecked.delete(ck);
      }
      let parentKey = getParentKey(key);
      while (parentKey) {
        newChecked.delete(parentKey);
        parentKey = getParentKey(parentKey);
      }
    } else {
      newChecked.add(key);
      for (const ck of childKeys) {
        newChecked.add(ck);
      }
      let parentKey = getParentKey(key);
      while (parentKey) {
        const pNode = findNode(treeNode, parentKey);
        if (pNode && pNode.children) {
          const allDescendantKeys = collectDescendantKeys(pNode.children);
          const allChecked = allDescendantKeys.every((k) => newChecked.has(k));
          if (allChecked) {
            newChecked.add(parentKey);
          }
        }
        parentKey = getParentKey(parentKey);
      }
    }

    onChange(Array.from(newChecked));
  }

  function renderNode(node: TreeNode, level: number, palette: (typeof PALETTE)[number]) {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expanded.has(node.key);
    const isChecked = checkedSet.has(node.key);
    const indeterminate = isIndeterminate(node.key);

    return (
      <div key={node.key}>
        <div
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors",
            isChecked || indeterminate ? palette.itemChecked : "hover:bg-muted/50",
            level === 1 && "font-medium",
          )}
          style={{ paddingLeft: `${(level - 1) * 20 + 8}px` }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpand(node.key)}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </button>
          ) : (
            <span className="size-4 shrink-0" />
          )}

          <Checkbox
            checked={indeterminate ? "indeterminate" : isChecked}
            onCheckedChange={() => toggle(node.key)}
            disabled={disabled}
            className={palette.checkbox}
          />

          <span
            className={cn(
              "text-sm select-none",
              level === 1 && "text-foreground/90",
              (isChecked || indeterminate) && palette.text,
              disabled && "opacity-70",
            )}
          >
            {node.title}
          </span>
        </div>

        {hasChildren && isExpanded && (
          <div>{node.children!.map((child) => renderNode(child, level + 1, palette))}</div>
        )}
      </div>
    );
  }

  if (treeNode.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">Không có dữ liệu phân quyền</p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {treeNode.map((module, index) => {
        const palette = PALETTE[index % PALETTE.length];
        const descendantKeys = module.children ? collectDescendantKeys(module.children) : [];
        const total = descendantKeys.length;
        const checkedCount = descendantKeys.filter((k) => checkedSet.has(k)).length;
        const isFull = total > 0 && checkedCount === total;
        const isPartial = checkedCount > 0 && checkedCount < total;
        const isModuleExpanded = expanded.has(module.key);

        return (
          <Card
            key={module.key}
            className={cn(
              "border py-0 transition-all",
              palette.border,
              isFull && cn("ring-2", palette.ring),
              isPartial && cn("ring-1", palette.ring),
            )}
          >
            <CardHeader
              className={cn(
                "flex flex-row items-center gap-2 rounded-t-xl px-4 py-3",
                palette.headerBg,
              )}
            >
              <button
                type="button"
                onClick={() => toggleExpand(module.key)}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              >
                {isModuleExpanded ? (
                  <ChevronDown className="size-4" />
                ) : (
                  <ChevronRight className="size-4" />
                )}
              </button>

              <span className={cn("size-2.5 shrink-0 rounded-full", palette.dot)} />

              <Checkbox
                checked={isPartial ? "indeterminate" : isFull}
                onCheckedChange={() => toggle(module.key)}
                disabled={disabled}
                className={cn("shrink-0", palette.checkbox)}
              />

              <CardTitle className={cn("flex-1 truncate text-sm", palette.text)}>
                {module.title}
              </CardTitle>

              <Badge
                className={cn(
                  "shrink-0",
                  isFull || isPartial ? palette.badge : "bg-muted text-muted-foreground",
                )}
              >
                {checkedCount}/{total}
              </Badge>
            </CardHeader>

            {isModuleExpanded && (
              <CardContent className="space-y-0.5 px-3 pb-3">
                {module.children && module.children.length > 0 ? (
                  module.children.map((child) => renderNode(child, 1, palette))
                ) : (
                  <p className="px-2 py-2 text-xs text-muted-foreground">Không có quyền con</p>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
