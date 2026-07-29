import { Globe, Image, Music, Video } from "lucide-react";

export const enumData = {
  PAGE: {
    PAGEINDEX: 1,
    PAGESIZE: 10,
    PAGESIZE_MAX: 1000000,
    LST_PAGESIZE: [10, 20, 50, 100],
    TOTAL: 0,
  },
  maxSizeUpload: 5 * 1024 * 1024,

  STATUS_FILTER: {
    ACTIVE: { code: "ACTIVE", name: "Đang hoạt động", value: false },
    INACTIVE: { code: "INACTIVE", name: "Ngưng hoạt động", value: true },
    ALL: { code: "ALL", name: "Tất cả", value: null },
  },

  GENDER: {
    MALE: { code: "MALE", name: "Nam" },
    FEMALE: { code: "FEMALE", name: "Nữ" },
    OTHER: { code: "OTHER", name: "Khác" },
  },

  ACTION_TYPE: {
    CREATE: {
      code: "CREATE",
      name: "Thêm mới",
      type: "ThemMoi",
      color: "green",
    },
    APPROVE: {
      code: "APPROVE",
      name: "Duyệt",
      type: "Duyet",
      color: "emerald",
    },
    ACTIVATE: {
      code: "ACTIVATE",
      name: "Kích hoạt",
      type: "KichHoat",
      color: "teal",
    },
    LOGIN: {
      code: "LOGIN",
      name: "Đăng nhập",
      type: "DangNhap",
      color: "lime",
    },

    UPDATE: {
      code: "UPDATE",
      name: "Cập nhật",
      type: "CapNhat",
      color: "amber",
    },
    EDIT: {
      code: "EDIT",
      name: "Chỉnh sửa",
      type: "ChinhSua",
      color: "orange",
    },

    DELETE: {
      code: "DELETE",
      name: "Xoá bỏ",
      type: "XoaBo",
      color: "red",
    },
    REJECT: {
      code: "REJECT",
      name: "Từ chối",
      type: "TuChoi",
      color: "rose",
    },
    CANCEL: {
      code: "CANCEL",
      name: "Huỷ",
      type: "Huy",
      color: "slate",
    },
    DEACTIVATE: {
      code: "DEACTIVATE",
      name: "Ngưng hoạt động",
      type: "NgungHoatDong",
      color: "gray",
    },
    LOGOUT: {
      code: "LOGOUT",
      name: "Đăng xuất",
      type: "DangXuat",
      color: "zinc",
    },

    SYNC: {
      code: "SYNC",
      name: "Đồng bộ",
      type: "DongBo",
      color: "blue",
    },
    SEND_APPROVE: {
      code: "SEND_APPROVE",
      name: "Gửi duyệt",
      type: "GuiDuyet",
      color: "cyan",
    },
    RESTORE: {
      code: "RESTORE",
      name: "Khôi phục",
      type: "KhoiPhuc",
      color: "sky",
    },
    REGISTER: {
      code: "REGISTER",
      name: "Đăng ký",
      type: "DangKy",
      color: "indigo",
    },

    IMPORT_EXCEL: {
      code: "IMPORT_EXCEL",
      name: "Nhập excel",
      type: "NhapExcel",
      color: "purple",
    },
    UPLOAD_FILE: {
      code: "UPLOAD_FILE",
      name: "Tải file lên",
      type: "TaiFileLen",
      color: "violet",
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
    DEVICE: { code: "DEVICE", name: "Thiết bị", color: "#1976D2" },
    BRANCH: { code: "BRANCH", name: "Chi nhánh", color: "#4CAF50" },
    DEVICE_GROUP: {
      code: "DEVICE_GROUP",
      name: "Nhóm thiết bị",
      color: "#FF9800",
    },
    ALL: { code: "ALL", name: "Tất cả", color: "#9E9E9E" },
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
    NONE: { code: "NONE", name: "Không lặp" },
    DAILY: { code: "DAILY", name: "Hàng ngày" },
    WEEKLY: { code: "WEEKLY", name: "Hàng tuần" },
    MONTHLY: { code: "MONTHLY", name: "Hàng tháng" },
    ALWAYS: { code: "ALWAYS", name: "Luôn luôn" },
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
    ONLINE: { code: "ONLINE", name: "Đang hoạt động", color: "#00FF00" },
    OFFLINE: { code: "OFFLINE", name: "Ngắt kết nối", color: "#FF0000" },
    PENDING_ACTIVATION: {
      code: "PENDING_ACTIVATION",
      name: "Chờ kích hoạt",
      color: "#00FFFF",
    },
    ERROR: { code: "ERROR", name: "Lỗi", color: "#FF00FF" },
    MAINTENANCE: { code: "MAINTENANCE", name: "Bảo trì", color: "#FFFF00" },
    ALL: { code: "ALL", name: "Tất cả", color: "#9E9E9E" },
  },
};

export const DURATION_AUTO_TYPES: MediaFileType[] = ["VIDEO", "AUDIO"];

export type ApprovalStatus = keyof typeof enumData.PLAYLIST_STATUS;
export type PlaylistTargetType = keyof typeof enumData.PLAYLIST_TARGET_TYPE;
export type MediaFileType = keyof typeof enumData.FILE_TYPE;
export type RecurrenceType = keyof typeof enumData.RECURRENCE_TYPE;
export type OrientationType = keyof typeof enumData.ORIENTATIONS;
export type DeviceStatus = keyof typeof enumData.DEVICE_STATUS;
