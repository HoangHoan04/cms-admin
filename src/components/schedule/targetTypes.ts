import type { PlaylistTargetType } from "@/common/enums";
import { Boxes, Layers, type LucideIcon, MapPin, Monitor } from "lucide-react";

/** Các kiểu nơi phát, theo thứ tự từ rộng đến hẹp */
export const targetTypes: Record<PlaylistTargetType, { label: string; icon: LucideIcon }> = {
  ALL: { label: "Tất cả", icon: Layers },
  BRANCH: { label: "Chi nhánh", icon: MapPin },
  DEVICE_GROUP: { label: "Nhóm thiết bị", icon: Boxes },
  DEVICE: { label: "Màn hình", icon: Monitor },
};
