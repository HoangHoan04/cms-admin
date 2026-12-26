import { ROUTES } from "@/common/constants";
import { ChartColumn, type LucideIcon, RadioTower, Settings2 } from "lucide-react";

export interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  /** Trang cá nhân, ai đăng nhập cũng mở được nên không cần quyền */
  isPublic?: boolean;
}

export interface MenuGroup {
  label?: string;
  items: MenuItem[];
}

export interface MenuSection {
  id: string;
  label: string;
  icon: LucideIcon;
  groups: MenuGroup[];
}

const {
  HOME,
  DEVICE_MONITOR,
  CAMPAIGN_MANAGER,
  CONTENT_MANAGER,
  LAYOUT_MANAGER,
  DEVICE_MANAGER,
  REPORTS_MANAGER,
  HR_MANAGER,
  ROLE_MANAGER,
  SYSTEM_SETTINGS,
} = ROUTES.MAIN;

const item = (route: { key: string; label: string; path: string; icon: LucideIcon }): MenuItem => ({
  id: route.key,
  label: route.label,
  path: route.path,
  icon: route.icon,
});

export const menuSections: MenuSection[] = [
  {
    id: "operations",
    label: "Vận hành",
    icon: RadioTower,
    groups: [
      { items: [item(HOME), item(DEVICE_MONITOR)] },
      {
        label: CAMPAIGN_MANAGER.label,
        items: [
          item(CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER),
          item(CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER),
          item(CAMPAIGN_MANAGER.children.TIME_SLOT_MANAGER),
          item(CAMPAIGN_MANAGER.children.EMERGENCY),
        ],
      },
      {
        label: CONTENT_MANAGER.label,
        items: [
          item(CONTENT_MANAGER.children.MEDIA_MANAGER),
          item(LAYOUT_MANAGER.children.LAYOUT_LIST),
          item(LAYOUT_MANAGER.children.SCREEN_RESOLUTION),
        ],
      },
      {
        label: DEVICE_MANAGER.label,
        items: [
          item(DEVICE_MANAGER.children.DEVICE_LIST),
          item(DEVICE_MANAGER.children.DEVICE_PENDING),
          item(DEVICE_MANAGER.children.DEVICE_GROUP_MANAGER),
        ],
      },
    ],
  },
  {
    id: "reports",
    label: "Báo cáo",
    icon: ChartColumn,
    groups: [
      {
        label: "Báo cáo",
        items: [
          item(REPORTS_MANAGER.children.DISPLAY_AVAILABILITY),
          item(REPORTS_MANAGER.children.PLAY_LOG),
          item(REPORTS_MANAGER.children.ACTION_LOG),
        ],
      },
    ],
  },
  {
    id: "admin",
    label: "Quản trị",
    icon: Settings2,
    groups: [
      {
        label: HR_MANAGER.label,
        items: [
          item(HR_MANAGER.children.COMPANY_MANAGER),
          item(HR_MANAGER.children.BRANCH_MANAGER),
          item(HR_MANAGER.children.DEPARTMENT_MANAGER),
          item(HR_MANAGER.children.EMPLOYEE_MANAGER),
        ],
      },
      {
        label: ROLE_MANAGER.label,
        items: [
          item(ROLE_MANAGER.children.ROLE_LIST),
          item(ROLE_MANAGER.children.ASSIGN_PERMISSION),
        ],
      },
      {
        label: SYSTEM_SETTINGS.label,
        items: [
          item(SYSTEM_SETTINGS.children.USER_MANAGER),
          item(SYSTEM_SETTINGS.children.SESSION_MANAGER),
          { ...item(SYSTEM_SETTINGS.children.APPEARANCE), isPublic: true },
        ],
      },
    ],
  },
];

/** Mục menu ứng với đường dẫn, kể cả trang con như /device-manager/device-list/detail/:id */
export const findMenuItem = (pathname: string, sections: MenuSection[] = menuSections) => {
  let best: { section: MenuSection; item: MenuItem } | undefined;
  for (const section of sections) {
    for (const group of section.groups) {
      for (const it of group.items) {
        const matched =
          it.path === "/"
            ? pathname === "/"
            : pathname === it.path || pathname.startsWith(`${it.path}/`);
        if (matched && it.path.length > (best?.item.path.length ?? 0)) best = { section, item: it };
      }
    }
  }
  return best;
};
