import { ROUTES } from "@/common/constants";

const { path, children } = ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST;

export const devicePaths = {
  list: path,
  detail: (id: string) => children.DETAIL_DEVICE.path.replace(":id", id),
  edit: (id: string) => children.EDIT_DEVICE.path.replace(":id", id),
};
