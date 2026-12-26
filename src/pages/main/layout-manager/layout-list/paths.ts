import { ROUTES } from "@/common/constants";

const { path, children } = ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST;

export const layoutPaths = {
  list: path,
  add: children.ADD_LAYOUT.path,
  detail: (id: string) => children.DETAIL_LAYOUT.path.replace(":id", id),
  edit: (id: string) => children.EDIT_LAYOUT.path.replace(":id", id),
};
