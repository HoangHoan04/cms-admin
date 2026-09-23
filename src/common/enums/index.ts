import { Globe, Image, Music, Video } from "lucide-react";

export const enumData = {
  PAGE: {
    PAGE_INDEX: 1,
    PAGE_SIZE: 10,
    PAGE_SIZE_MAX: 1000000,
    LST_PAGESIZE: [10, 20, 50, 100],
    TOTAL: 0,
  },
  maxSizeUpload: 200 * 1024 * 1024,

  STATUS_ISDELETED_FILTER: {
    ACTIVE: {
      code: "ACTIVE",
      name: "Đang hoạt động",
      value: false,
    },
    INACTIVE: {
      code: "INACTIVE",
      name: "Ngưng hoạt động",
      value: true,
    },
    ALL: {
      code: "ALL",
      name: "Tất cả",
      value: null,
    },
  },

  STATUS_ISACTIVE_FILTER: {
    ACTIVE: {
      code: "ACTIVE",
      name: "Đang hoạt động",
      value: true,
    },
    INACTIVE: {
      code: "INACTIVE",
      name: "Ngưng hoạt động",
      value: false,
    },
    ALL: {
      code: "ALL",
      name: "Tất cả",
      value: null,
    },
  },

  GENDER: {
    MALE: {
      code: "MALE",
      name: "Nam",
    },
    FEMALE: {
      code: "FEMALE",
      name: "Nữ",
    },
    OTHER: {
      code: "OTHER",
      name: "Khác",
    },
  },

  ACTION_TYPE: {
    CREATE: {
      code: "CREATE",
      name: "Thêm mới",
      type: "ThemMoi",
      color: "#00FF00",
    },
    APPROVE: {
      code: "APPROVE",
      name: "Duyệt",
      type: "Duyet",
      color: "#00FF00",
    },
    ACTIVATE: {
      code: "ACTIVATE",
      name: "Kích hoạt",
      type: "KichHoat",
      color: "#00FF00",
    },
    LOGIN: {
      code: "LOGIN",
      name: "Đăng nhập",
      type: "DangNhap",
      color: "#00FF00",
    },

    UPDATE: {
      code: "UPDATE",
      name: "Cập nhật",
      type: "CapNhat",
      color: "#FFFF00",
    },
    EDIT: {
      code: "EDIT",
      name: "Chỉnh sửa",
      type: "ChinhSua",
      color: "#FFA500",
    },

    DELETE: {
      code: "DELETE",
      name: "Xoá bỏ",
      type: "XoaBo",
      color: "#FF0000",
    },
    REJECT: {
      code: "REJECT",
      name: "Từ chối",
      type: "TuChoi",
      color: "#FF0000",
    },
    CANCEL: {
      code: "CANCEL",
      name: "Huỷ",
      type: "Huy",
      color: "#78716C",
    },
    DEACTIVATE: {
      code: "DEACTIVATE",
      name: "Ngưng hoạt động",
      type: "NgungHoatDong",
      color: "#808080",
    },
    LOGOUT: {
      code: "LOGOUT",
      name: "Đăng xuất",
      type: "DangXuat",
      color: "#78716C",
    },

    SYNC: {
      code: "SYNC",
      name: "Đồng bộ",
      type: "DongBo",
      color: "#0000FF",
    },
    SEND_APPROVE: {
      code: "SEND_APPROVE",
      name: "Gửi duyệt",
      type: "GuiDuyet",
      color: "#00FFFF",
    },
    RESTORE: {
      code: "RESTORE",
      name: "Khôi phục",
      type: "KhoiPhuc",
      color: "#00FFFF",
    },
    REGISTER: {
      code: "REGISTER",
      name: "Đăng ký",
      type: "DangKy",
      color: "#4B0082",
    },
    IMPORT_EXCEL: {
      code: "IMPORT_EXCEL",
      name: "Nhập excel",
      type: "NhapExcel",
      color: "#800080",
    },
    UPLOAD_FILE: {
      code: "UPLOAD_FILE",
      name: "Tải file lên",
      type: "TaiFileLen",
      color: "#800080",
    },
    LOCK: {
      code: "LOCK",
      name: "Khóa",
      color: "#FF0000",
    },
    UNLOCK: {
      code: "UNLOCK",
      name: "Mở khóa",
      color: "#00FF00",
    },
  },

  FILE_TYPE: {
    IMAGE: {
      id: "IMAGE",
      code: "IMAGE",
      name: "Hình ảnh",
      value: "IMAGE",
      color: "text-emerald-500",
      icon: Image,
    },
    VIDEO: {
      id: "VIDEO",
      code: "VIDEO",
      name: "Video",
      value: "VIDEO",
      color: "text-blue-500",
      icon: Video,
    },
    AUDIO: {
      id: "AUDIO",
      code: "AUDIO",
      name: "Audio",
      value: "AUDIO",
      color: "text-purple-500",
      icon: Music,
    },
    HTML5: {
      id: "HTML5",
      code: "HTML5",
      name: "HTML5",
      value: "HTML5",
      color: "text-orange-500",
      icon: Globe,
    },
    STREAM: {
      id: "STREAM",
      code: "STREAM",
      name: "Stream",
      value: "STREAM",
      color: "text-rose-500",
      icon: Globe,
    },
  },

  ORIENTATIONS: {
    LANDSCAPE: {
      id: "LANDSCAPE",
      code: "LANDSCAPE",
      name: "Ngang",
      value: "LANDSCAPE",
      color: "text-blue-500",
    },
    PORTRAIT: {
      id: "PORTRAIT",
      code: "PORTRAIT",
      name: "Dọc",
      value: "PORTRAIT",
      color: "text-green-500",
    },
    SQUARE: {
      id: "SQUARE",
      code: "SQUARE",
      name: "Vuông",
      value: "SQUARE",
      color: "text-purple-500",
    },
  },

  PLAYLIST_TARGET_TYPE: {
    DEVICE: {
      code: "DEVICE",
      name: "Thiết bị",
      color: "#1976D2",
    },
    BRANCH: {
      code: "BRANCH",
      name: "Chi nhánh",
      color: "#4CAF50",
    },
    DEVICE_GROUP: {
      code: "DEVICE_GROUP",
      name: "Nhóm thiết bị",
      color: "#FF9800",
    },
    ALL: {
      code: "ALL",
      name: "Tất cả",
      color: "#9E9E9E",
    },
  },

  DAYS_OF_WEEK: [
    { key: "T2", label: "Thứ 2" },
    { key: "T3", label: "Thứ 3" },
    { key: "T4", label: "Thứ 4" },
    { key: "T5", label: "Thứ 5" },
    { key: "T6", label: "Thứ 6" },
    { key: "T7", label: "Thứ 7" },
    { key: "CN", label: "Chủ nhật" },
  ],

  RECURRENCE_TYPE: {
    NONE: {
      code: "NONE",
      name: "Không lặp",
    },
    DAILY: {
      code: "DAILY",
      name: "Hàng ngày",
    },
    WEEKLY: {
      code: "WEEKLY",
      name: "Hàng tuần",
    },
    MONTHLY: {
      code: "MONTHLY",
      name: "Hàng tháng",
    },
    ALWAYS: {
      code: "ALWAYS",
      name: "Luôn luôn",
    },
  },

  PLAYLIST_STATUS: {
    DRAFT: {
      id: "DRAFT",
      code: "DRAFT",
      name: "Bản nháp",
      colorClass: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    },
    PENDING_APPROVAL: {
      id: "PENDING_APPROVAL",
      code: "PENDING_APPROVAL",
      name: "Chờ duyệt",
      colorClass: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    },
    APPROVED: {
      id: "APPROVED",
      code: "APPROVED",
      name: "Đã duyệt",
      colorClass: "bg-green-500/10 text-green-500 border-green-500/20",
    },
    REJECTED: {
      id: "REJECTED",
      code: "REJECTED",
      name: "Từ chối",
      colorClass: "bg-red-500/10 text-red-500 border-red-500/20",
    },
  },

  DEVICE_STATUS: {
    ONLINE: {
      code: "ONLINE",
      name: "Đang hoạt động",
      color: "#10b981",
      colorName: "emerald",
      colorClass:
        "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-500/20",
    },
    OFFLINE: {
      code: "OFFLINE",
      name: "Ngắt kết nối",
      color: "#6b7280",
      colorName: "gray",
      colorClass:
        "bg-gray-500/10 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400 border-gray-500/20",
    },
    PENDING_ACTIVATION: {
      code: "PENDING_ACTIVATION",
      name: "Chờ kích hoạt",
      color: "#f59e0b",
      colorName: "amber",
      colorClass:
        "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border-amber-500/20",
    },
    ERROR: {
      code: "ERROR",
      name: "Lỗi",
      color: "#ef4444",
      colorName: "red",
      colorClass:
        "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 border-red-500/20",
    },
    MAINTENANCE: {
      code: "MAINTENANCE",
      name: "Bảo trì",
      color: "#3b82f6",
      colorName: "blue",
      colorClass:
        "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border-blue-500/20",
    },
    ALL: {
      code: "ALL",
      name: "Tất cả",
      color: "#71717a",
      colorName: "zinc",
      colorClass:
        "bg-zinc-500/10 text-zinc-500 dark:bg-zinc-500/20 dark:text-zinc-400 border-zinc-500/20",
    },
  },

  REMOTE_ACTION_CONFIG: {
    REBOOT: {
      code: "REBOOT",
      name: "Khởi động lại",
      color: "#00FF00",
    },
    SCREENSHOT: {
      code: "SCREENSHOT",
      name: "Chụp màn hình",
      color: "#0000FF",
    },
    CLEAR_CACHE: {
      code: "CLEAR_CACHE",
      name: "Xóa bộ nhớ đệm",
      color: "#FFFF00",
    },
    UPDATE_APP: {
      code: "UPDATE_APP",
      name: "Cập nhật ứng dụng",
      color: "#00FFFF",
    },
    VOLUME_SET: {
      code: "VOLUME_SET",
      name: "Đặt âm lượng",
      color: "#FF00FF",
    },
    POWER_ON: {
      code: "POWER_ON",
      name: "Bật nguồn",
      color: "#008000",
    },
    POWER_OFF: {
      code: "POWER_OFF",
      name: "Tắt nguồn",
      color: "#808080",
    },
    SYNC_NOW: {
      code: "SYNC_NOW",
      name: "Đồng bộ ngay",
      color: "#FFA500",
    },
  },

  OS_TYPE: {
    ANDROID: {
      code: "ANDROID",
      name: "Android",
      category: "android",
      color: "#A4C639",
    },
    CHROME_OS: {
      code: "CHROME_OS",
      name: "ChromeOS",
      category: "chromeOS",
      color: "#4285F4",
    },
    WEB_OS: {
      code: "WEB_OS",
      name: "webOS",
      category: "lg",
      color: "#C62828",
    },
    LINUX: {
      code: "LINUX",
      name: "Linux",
      category: "linux",
      color: "#2E8B57",
    },
    TIZEN: {
      code: "TIZEN",
      name: "Tizen",
      category: "sssp",
      color: "#6A1B9A",
    },
    WINDOWS: {
      code: "WINDOWS",
      name: "Windows",
      category: "windows",
      color: "#00A4EF",
    },
  },
};

export const DURATION_AUTO_TYPES: MediaFileType[] = ["VIDEO", "AUDIO"];

export type ApprovalStatus = keyof typeof enumData.PLAYLIST_STATUS;
export type PlaylistTargetType = keyof typeof enumData.PLAYLIST_TARGET_TYPE;
export type MediaFileType = keyof typeof enumData.FILE_TYPE;
export type RecurrenceType = keyof typeof enumData.RECURRENCE_TYPE;
export type OrientationType = keyof typeof enumData.ORIENTATIONS;
export type DeviceStatus = keyof typeof enumData.DEVICE_STATUS;
