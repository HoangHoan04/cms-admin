import {
  AlertTriangle,
  Bell,
  Building2,
  Calendar,
  Clock,
  CogIcon,
  FileText,
  Film,
  FolderOpen,
  GitBranch,
  Home,
  KeyRound,
  Layout,
  LogIn,
  Monitor,
  Network,
  PlaySquare,
  Proportions,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  UserCog,
  Users,
  UserSquare2,
  Webhook,
} from "lucide-react";

export const ROUTES = {
  AUTH: {
    LOGIN: {
      key: "LOGIN",
      label: "Đăng nhập",
      path: "/login",
      isShow: false,
    },
  },

  MAIN: {
    // 1. Trang chủ
    HOME: {
      key: "HOME",
      label: "Tổng quan",
      path: "/",
      icon: Home,
    },

    // 2. Quản lý báo cáo
    REPORTS_MANAGER: {
      key: "REPORTS_MANAGER",
      label: "Báo cáo & Thống kê",
      path: "/reports-manager",
      icon: FileText,
      children: {
        DISPLAY_AVAILABILITY: {
          key: "DISPLAY_AVAILABILITY",
          label: "Báo cáo hoạt động màn hình",
          path: "/reports-manager/display-availability",
          icon: Monitor,
        },
        PLAY_LOG: {
          key: "PLAY_LOG",
          label: "Lịch sử phát",
          path: "/reports-manager/play-log",
          icon: FileText,
        },
        ACTION_LOG: {
          key: "ACTION_LOG",
          label: "Nhật ký hệ thống",
          path: "/reports-manager/action-log",
          icon: FileText,
        },
      },
    },

    // 3. Giám sát thiết bị
    DEVICE_MONITOR: {
      key: "DEVICE_MONITOR",
      label: "Giám sát thiết bị",
      path: "/device-monitor",
      icon: Monitor,
    },

    // 4. Quản lý chiến dịch & Lịch phát
    CAMPAIGN_MANAGER: {
      key: "CAMPAIGN_MANAGER",
      icon: PlaySquare,
      label: "Chiến dịch & Lịch phát",
      path: "/campaign-manager",
      children: {
        PLAYLIST_MANAGER: {
          key: "PLAYLIST_MANAGER",
          label: "Danh sách phát",
          path: "/campaign-manager/playlist-manager",
          icon: PlaySquare,
          children: {
            ADD_PLAYLIST: {
              key: "ADD_PLAYLIST",
              label: "Thêm danh sách phát",
              path: "/campaign-manager/playlist-manager/add",
              isShow: false,
            },
            EDIT_PLAYLIST: {
              key: "EDIT_PLAYLIST",
              label: "Chỉnh sửa danh sách phát",
              path: "/campaign-manager/playlist-manager/edit/:id",
              isShow: false,
            },
            DETAIL_PLAYLIST: {
              key: "DETAIL_PLAYLIST",
              label: "Chi tiết danh sách phát",
              path: "/campaign-manager/playlist-manager/detail/:id",
              isShow: false,
            },
          },
        },

        SCHEDULE_MANAGER: {
          key: "SCHEDULE_MANAGER",
          label: "Cấu hình lịch phát",
          path: "/campaign-manager/schedule-manager",
          icon: Calendar,
          children: {
            ASSIGN_SCHEDULE: {
              key: "ASSIGN_SCHEDULE",
              label: "Thiết lập lịch phát",
              path: "/campaign-manager/schedule-manager/:playlistId",
              isShow: false,
            },
            EDIT_SCHEDULE: {
              key: "EDIT_SCHEDULE",
              label: "Chỉnh sửa lịch phát",
              path: "/campaign-manager/schedule-manager/edit/:id",
              isShow: false,
            },
          },
        },

        TIME_SLOT_MANAGER: {
          key: "TIME_SLOT_MANAGER",
          label: "Khung giờ phát",
          path: "/campaign-manager/time-slot-manager",
          icon: Clock,
        },

        EMERGENCY: {
          key: "EMERGENCY",
          label: "Phát khẩn cấp",
          path: "/campaign-manager/emergency",
          icon: AlertTriangle,
        },
      },
    },

    // 5. Quản lý nội dung
    CONTENT_MANAGER: {
      key: "CONTENT_MANAGER",
      label: "Quản lý nội dung",
      icon: Film,
      path: "/content-manager",
      children: {
        MEDIA_MANAGER: {
          key: "MEDIA",
          label: "Thư viện Media",
          path: "/content-manager/media-manager",
          icon: Film,
        },
        WIDGET_MANAGER: {
          key: "WIDGET_MANAGER",
          label: "Widget động",
          path: "/content-manager/widget-manager",
          icon: Proportions,
        },
      },
    },

    // 6. Quản lý bố cục & độ phân giải
    LAYOUT_MANAGER: {
      key: "LAYOUT_MANAGER",
      label: "Bố cục màn hình",
      path: "/layout-manager",
      icon: Layout,
      children: {
        LAYOUT_LIST: {
          key: "LAYOUT_LIST",
          label: "Danh sách Layout",
          icon: Layout,
          path: "/layout-manager",
          children: {
            ADD_LAYOUT: {
              key: "ADD_LAYOUT",
              label: "Thêm Layout",
              path: "/layout-manager/add",
              isShow: false,
            },
            EDIT_LAYOUT: {
              key: "EDIT_LAYOUT",
              label: "Chỉnh sửa Layout",
              path: "/layout-manager/edit/:id",
              isShow: false,
            },
            DETAIL_LAYOUT: {
              key: "DETAIL_LAYOUT",
              label: "Chi tiết Layout",
              path: "/layout-manager/detail/:id",
              isShow: false,
            },
          },
        },
        SCREEN_RESOLUTION: {
          key: "SCREEN_RESOLUTION",
          label: "Độ phân giải",
          path: "/layout-manager/screen-resolution",
          icon: Monitor,
        },
      },
    },

    // 7. Quản lý thiết bị
    DEVICE_MANAGER: {
      key: "DEVICE_MANAGER",
      label: "Quản lý thiết bị",
      icon: Monitor,
      path: "/device-manager",
      children: {
        DEVICE_PENDING: {
          key: "DEVICE_PENDING",
          label: "Thiết bị chờ duyệt",
          path: "/device-manager/pending",
          icon: ShieldCheck,
        },
        DEVICE_LIST: {
          key: "DEVICE_LIST",
          label: "Thiết bị",
          path: "/device-manager/device-list",
          icon: Monitor,
          children: {
            DETAIL_DEVICE: {
              key: "DETAIL_DEVICE",
              label: "Chi tiết thiết bị",
              path: "/device-manager/device-list/detail/:id",
              isShow: false,
            },
            EDIT_DEVICE: {
              key: "EDIT_DEVICE",
              label: "Chỉnh sửa thiết bị",
              path: "/device-manager/device-list/edit/:id",
              isShow: false,
            },
          },
        },
        DEVICE_GROUP_MANAGER: {
          key: "DEVICE_GROUP_MANAGER",
          label: "Nhóm thiết bị",
          path: "/device-manager/device-group-manager",
          icon: FolderOpen,
        },
      },
    },

    // 8. Quản lý nhân sự
    HR_MANAGER: {
      key: "HR_MANAGER",
      label: "Quản lý nhân sự",
      icon: Users,
      children: {
        COMPANY_MANAGER: {
          key: "COMPANY_MANAGER",
          label: "Công ty",
          path: "/hr-manager/company-manager",
          icon: Building2,
        },
        BRANCH_MANAGER: {
          key: "BRANCH_MANAGER",
          label: "Chi nhánh",
          path: "/hr-manager/branch-manager",
          icon: GitBranch,
        },
        DEPARTMENT_MANAGER: {
          key: "DEPARTMENT_MANAGER",
          label: "Phòng ban",
          path: "/hr-manager/department-manager",
          icon: Network,
        },
        EMPLOYEE_MANAGER: {
          key: "EMPLOYEE_MANAGER",
          label: "Nhân viên",
          path: "/hr-manager/employee-manager",
          icon: UserSquare2,
          children: {
            ADD_EMPLOYEE: {
              key: "ADD_EMPLOYEE",
              label: "Thêm nhân viên",
              path: "/hr-manager/employee-manager/add",
              isShow: false,
            },
            EDIT_EMPLOYEE: {
              key: "EDIT_EMPLOYEE",
              label: "Chỉnh sửa nhân viên",
              path: "/hr-manager/employee-manager/edit/:id",
              isShow: false,
            },
            DETAIL_EMPLOYEE: {
              key: "DETAIL_EMPLOYEE",
              label: "Chi tiết nhân viên",
              path: "/hr-manager/employee-manager/detail/:id",
              isShow: false,
            },
          },
        },
      },
    },

    // 9. Quản lý phân quyền
    ROLE_MANAGER: {
      key: "ROLE_MANAGER",
      label: "Quản lý phân quyền",
      path: "/role-manager",
      icon: Shield,
      children: {
        ROLE_LIST: {
          key: "ROLE_LIST",
          label: "Vai trò",
          path: "/role-manager/role-list",
          icon: UserCog,
          children: {
            LIST_ROLE_EMPLOYEE: {
              key: "LIST_ROLE_EMPLOYEE",
              label: "Nhân viên theo vai trò",
              path: "/role-manager/role-list/list-role-employee/:id",
              isShow: false,
            },
          },
        },
        ASSIGN_PERMISSION: {
          key: "ASSIGN_PERMISSION",
          label: "Phân quyền",
          path: "/role-manager/assign-permission",
          icon: KeyRound,
        },
      },
    },

    // 10. Cài đặt hệ thống
    SYSTEM_SETTINGS: {
      key: "SYSTEM_SETTINGS",
      label: "Cài đặt hệ thống",
      path: "/system-settings",
      icon: CogIcon,
      children: {
        USER_MANAGER: {
          key: "USER_MANAGER",
          label: "Người dùng",
          path: "/system-settings/user-manager",
          icon: Users,
        },
        SESSION_MANAGER: {
          key: "SESSION_MANAGER",
          label: "Phiên đăng nhập",
          path: "/system-settings/session-manager",
          icon: LogIn,
        },
        GENERAL_SETTINGS: {
          key: "GENERAL_SETTINGS",
          label: "Cài đặt chung",
          path: "/system-settings/general-settings",
          icon: SlidersHorizontal,
        },
        API_SETTINGS: {
          key: "API_SETTINGS",
          label: "Cấu hình API",
          path: "/system-settings/api-settings",
          icon: Webhook,
        },
        NOTIFICATION_SETTINGS: {
          key: "NOTIFICATION_SETTINGS",
          label: "Cài đặt thông báo",
          path: "/system-settings/notification-settings",
          icon: Bell,
        },
      },
    },
  },
};
