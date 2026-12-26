import { type MenuSection, menuSections } from "@/config/menu";
import { useUser, useUserPermissions } from "@/store/authStore";
import { useCallback, useMemo } from "react";

/** Trả về hàm kiểm tra người dùng có được mở một trang hay không */
export const useCanOpen = () => {
  const isAdmin = !!useUser()?.isAdmin;
  const permissions = useUserPermissions();

  const allowed = useMemo(() => {
    const paths = new Set<string>();
    permissions.forEach((p) => {
      if (p.checked) p.pathWebs?.forEach((path) => path && paths.add(path));
    });
    return paths;
  }, [permissions]);

  return useCallback((path: string) => isAdmin || allowed.has(path), [isAdmin, allowed]);
};

/** Menu chỉ còn những trang người dùng được mở */
export const useMenuSections = (): MenuSection[] => {
  const canOpen = useCanOpen();
  return useMemo(
    () =>
      menuSections
        .map((section) => ({
          ...section,
          groups: section.groups
            .map((g) => ({ ...g, items: g.items.filter((i) => i.isPublic || canOpen(i.path)) }))
            .filter((g) => g.items.length),
        }))
        .filter((s) => s.groups.length),
    [canOpen],
  );
};
