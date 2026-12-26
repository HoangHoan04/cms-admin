import { ROUTES } from "@/common/constants";

type RouteConfig = Record<string, any>;

export interface RouteDetail {
  key: string;
  label: string;
  path?: string;
  parent?: RouteDetail;
}

const matchPathToPattern = (pathname: string, pattern: string): boolean => {
  const pathParts = pathname.split("/").filter(Boolean);
  const patternParts = pattern.split("/").filter(Boolean);
  if (pathParts.length !== patternParts.length) return false;
  return patternParts.every((part, idx) => part.startsWith(":") || part === pathParts[idx]);
};

/**
 * Tìm route khớp với đường dẫn hiện tại. Route sâu nhất được ưu tiên, và đường dẫn
 * cố định thắng đường dẫn có tham số (`/add` thắng `/:id`).
 */
export const getRouteByPath = (pathname: string): RouteDetail | undefined => {
  let best: { route: RouteDetail; score: number } | undefined;

  const traverse = (nodes: RouteConfig, depth: number, parent?: RouteDetail) => {
    Object.values(nodes).forEach((node) => {
      if (!node.key) {
        traverse(node, depth, parent);
        return;
      }
      const route: RouteDetail = { key: node.key, label: node.label, path: node.path, parent };
      if (node.path && matchPathToPattern(pathname, node.path)) {
        const score = depth + (node.path.includes(":") ? 0 : 100);
        if (!best || score > best.score) best = { route, score };
      }
      if (node.children) traverse(node.children, depth + 1, route);
    });
  };

  traverse(ROUTES, 0);
  return best?.route;
};
