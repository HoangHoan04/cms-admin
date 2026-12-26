import {
  Activity,
  BadgeCheck,
  Boxes,
  Building2,
  CalendarClock,
  CircleUser,
  Clock,
  History,
  Images,
  KeyRound,
  LayoutDashboard,
  ListVideo,
  LogIn,
  MapPin,
  Monitor,
  MonitorCheck,
  Network,
  Palette,
  PanelsTopLeft,
  Scaling,
  ScrollText,
  Shield,
  Siren,
  Users,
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
      icon: LayoutDashboard,
    },

    // 2. Quản lý báo cáo
    REPORTS_MANAGER: {
      key: "REPORTS_MANAGER",
      label: "Báo cáo",
      path: "/reports-manager",
      children: {
        DISPLAY_AVAILABILITY: {
          key: "DISPLAY_AVAILABILITY",
          label: "Hoạt động màn hình",
          path: "/reports-manager/display-availability",
          icon: Activity,
        },
        PLAY_LOG: {
          key: "PLAY_LOG",
          label: "Lịch sử phát",
          path: "/reports-manager/play-log",
          icon: History,
        },
        ACTION_LOG: {
          key: "ACTION_LOG",
          label: "Nhật ký hệ thống",
          path: "/reports-manager/action-log",
          icon: ScrollText,
        },
      },
    },

    // 3. Giám sát thiết bị
    DEVICE_MONITOR: {
      key: "DEVICE_MONITOR",
      label: "Giám sát",
      path: "/device-monitor",
      icon: MonitorCheck,
    },

    // 4. Quản lý chiến dịch & Lịch phát
    CAMPAIGN_MANAGER: {
      key: "CAMPAIGN_MANAGER",
      label: "Phát sóng",
      path: "/campaign-manager",
      children: {
        PLAYLIST_MANAGER: {
          key: "PLAYLIST_MANAGER",
          label: "Danh sách phát",
          path: "/campaign-manager/playlist-manager",
          icon: ListVideo,
          children: {
            ADD_PLAYLIST: {
              key: "ADD_PLAYLIST",
              label: "Tạo danh sách phát",
              path: "/campaign-manager/playlist-manager/add",
              isShow: false,
            },
            EDIT_PLAYLIST: {
              key: "EDIT_PLAYLIST",
              label: "Sửa danh sách phát",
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
          label: "Lịch phát",
          path: "/campaign-manager/schedule-manager",

          icon: CalendarClock,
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
          label: "Khung giờ",
          path: "/campaign-manager/time-slot-manager",

          icon: Clock,
        },

        EMERGENCY: {
          key: "EMERGENCY",
          label: "Phát khẩn cấp",
          path: "/campaign-manager/emergency",

          icon: Siren,
        },
      },
    },

    // 5. Quản lý nội dung
    CONTENT_MANAGER: {
      key: "CONTENT_MANAGER",
      label: "Nội dung",
      path: "/content-manager",
      children: {
        MEDIA_MANAGER: {
          key: "MEDIA",
          label: "Thư viện media",
          path: "/content-manager/media-manager",
          icon: Images,
        },
      },
    },

    // 6. Quản lý bố cục & độ phân giải
    LAYOUT_MANAGER: {
      key: "LAYOUT_MANAGER",
      label: "Bố cục màn hình",
      path: "/layout-manager",
      children: {
        LAYOUT_LIST: {
          key: "LAYOUT_LIST",
          label: "Bố cục màn hình",
          path: "/layout-manager",
          icon: PanelsTopLeft,
          children: {
            ADD_LAYOUT: {
              key: "ADD_LAYOUT",
              label: "Tạo bố cục",
              path: "/layout-manager/add",
              isShow: false,
            },
            EDIT_LAYOUT: {
              key: "EDIT_LAYOUT",
              label: "Sửa bố cục",
              path: "/layout-manager/edit/:id",
              isShow: false,
            },
            DETAIL_LAYOUT: {
              key: "DETAIL_LAYOUT",
              label: "Chi tiết bố cục",
              path: "/layout-manager/detail/:id",
              isShow: false,
            },
          },
        },
        SCREEN_RESOLUTION: {
          key: "SCREEN_RESOLUTION",
          label: "Độ phân giải",
          path: "/layout-manager/screen-resolution",
          icon: Scaling,
        },
      },
    },

    // 7. Quản lý thiết bị
    DEVICE_MANAGER: {
      key: "DEVICE_MANAGER",
      label: "Thiết bị",
      path: "/device-manager",
      children: {
        DEVICE_PENDING: {
          key: "DEVICE_PENDING",
          label: "Chờ duyệt",
          path: "/device-manager/pending",
          icon: BadgeCheck,
        },
        DEVICE_LIST: {
          key: "DEVICE_LIST",
          label: "Màn hình",
          path: "/device-manager/device-list",
          icon: Monitor,
          children: {
            DETAIL_DEVICE: {
              key: "DETAIL_DEVICE",
              label: "Chi tiết màn hình",
              path: "/device-manager/device-list/detail/:id",
              isShow: false,
            },
            EDIT_DEVICE: {
              key: "EDIT_DEVICE",
              label: "Sửa màn hình",
              path: "/device-manager/device-list/edit/:id",
              isShow: false,
            },
          },
        },
        DEVICE_GROUP_MANAGER: {
          key: "DEVICE_GROUP_MANAGER",
          label: "Nhóm thiết bị",
          path: "/device-manager/device-group-manager",
          icon: Boxes,
        },
      },
    },

    // 8. Quản lý nhân sự
    HR_MANAGER: {
      key: "HR_MANAGER",
      label: "Tổ chức",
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
          icon: MapPin,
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
          icon: Users,
          children: {
            ADD_EMPLOYEE: {
              key: "ADD_EMPLOYEE",
              label: "Thêm nhân viên",
              path: "/hr-manager/employee-manager/add",
              isShow: false,
            },
            EDIT_EMPLOYEE: {
              key: "EDIT_EMPLOYEE",
              label: "Sửa nhân viên",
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
      label: "Phân quyền",
      path: "/role-manager",
      children: {
        ROLE_LIST: {
          key: "ROLE_LIST",
          label: "Vai trò",
          path: "/role-manager/role-list",
          icon: Shield,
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
          label: "Quyền truy cập",
          path: "/role-manager/assign-permission",
          icon: KeyRound,
        },
      },
    },

    // 10. Cài đặt hệ thống
    SYSTEM_SETTINGS: {
      key: "SYSTEM_SETTINGS",
      label: "Hệ thống",
      path: "/system-settings",
      children: {
        USER_MANAGER: {
          key: "USER_MANAGER",
          label: "Người dùng",
          path: "/system-settings/user-manager",
          icon: CircleUser,
        },
        SESSION_MANAGER: {
          key: "SESSION_MANAGER",
          label: "Phiên đăng nhập",
          path: "/system-settings/session-manager",
          icon: LogIn,
        },
        APPEARANCE: {
          key: "APPEARANCE",
          label: "Tuỳ chỉnh giao diện",
          path: "/system-settings/appearance",
          icon: Palette,
        },
      },
    },
  },
};
