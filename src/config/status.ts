import { enumData } from "@/common/enums";
import type { Option } from "@/components/common/OptionList";
import type { FilterField } from "@/components/layout/FilterCustom";
import type { Tone } from "@/components/ui/status-tag";

interface StatusMeta {
  code: string;
  name: string;
  tone: Tone;
}

const unknown = (code?: string | null): StatusMeta => ({
  code: code ?? "",
  name: code || "Không rõ",
  tone: "off",
});

const lookup = (list: StatusMeta[]) => (code?: string | null) =>
  list.find((s) => s.code === code) ?? unknown(code);

export const DEVICE_STATUSES: StatusMeta[] = [
  { code: "ONLINE", name: "Trực tuyến", tone: "ok" },
  { code: "OFFLINE", name: "Ngoại tuyến", tone: "off" },
  { code: "ERROR", name: "Lỗi", tone: "bad" },
  { code: "MAINTENANCE", name: "Bảo trì", tone: "brand" },
  { code: "PENDING_ACTIVATION", name: "Chờ kích hoạt", tone: "warn" },
];
export const getDeviceStatus = lookup(DEVICE_STATUSES);

/** Thứ tự này cũng là thứ tự nhóm trên trang Danh sách phát */
export const APPROVAL_STATUSES: StatusMeta[] = [
  { code: "PENDING_APPROVAL", name: "Chờ duyệt", tone: "warn" },
  { code: "APPROVED", name: "Đã duyệt", tone: "ok" },
  { code: "DRAFT", name: "Bản nháp", tone: "off" },
  { code: "REJECTED", name: "Từ chối", tone: "bad" },
];
export const getApprovalStatus = lookup(APPROVAL_STATUSES);

export const COMMAND_STATUSES: StatusMeta[] = [
  { code: "PENDING", name: "Đang chờ", tone: "warn" },
  { code: "SENT", name: "Đã gửi", tone: "brand" },
  { code: "ACKED", name: "Xong", tone: "ok" },
  { code: "FAILED", name: "Lỗi", tone: "bad" },
];
export const getCommandStatus = lookup(COMMAND_STATUSES);

export const PLAY_STATUSES: StatusMeta[] = [
  { code: "SUCCESS", name: "Đã phát", tone: "ok" },
  { code: "INTERRUPTED", name: "Bị ngắt", tone: "warn" },
  { code: "SKIPPED", name: "Bỏ qua", tone: "bad" },
];
export const getPlayStatus = lookup(PLAY_STATUSES);

/** Bộ lọc "Hoạt động" có trên hầu hết danh sách */
export const activeFilterField: FilterField = {
  key: "isDeleted",
  label: "Hoạt động",
  type: "select",
  options: [
    { value: false, label: "Đang bật" },
    { value: true, label: "Đã tắt" },
  ],
};

export const toStatusOptions = (list: StatusMeta[]): Option[] =>
  list.map((s) => ({ value: s.code, label: s.name }));

const actionTones: Record<string, Tone> = {
  CREATE: "ok",
  APPROVE: "ok",
  ACTIVATE: "ok",
  UNLOCK: "ok",
  RESTORE: "ok",
  DELETE: "bad",
  REJECT: "bad",
  DEACTIVATE: "bad",
  LOCK: "bad",
  CANCEL: "off",
  LOGIN: "off",
  LOGOUT: "off",
};

export const ACTION_TYPES: StatusMeta[] = Object.values(enumData.ACTION_TYPE).map((a) => ({
  code: a.code,
  name: a.name,
  tone: actionTones[a.code] ?? "brand",
}));
export const getActionType = lookup(ACTION_TYPES);

/** Loại bản ghi trong nhật ký, mã là tên bảng phía máy chủ */
export const LOG_SUBJECTS: { code: string; name: string }[] = [
  { code: "PlaylistEntity", name: "Danh sách phát" },
  { code: "EmergencyBroadcastEntity", name: "Phát khẩn cấp" },
  { code: "TimeSlotEntity", name: "Khung giờ" },
  { code: "MediaEntity", name: "Media" },
  { code: "LayoutEntity", name: "Bố cục màn hình" },
  { code: "ScreenResolutionEntity", name: "Độ phân giải" },
  { code: "DeviceEntity", name: "Màn hình" },
  { code: "DeviceGroupEntity", name: "Nhóm thiết bị" },
  { code: "DeviceCommandEntity", name: "Lệnh điều khiển" },
  { code: "UserEntity", name: "Người dùng" },
  { code: "EmployeeEntity", name: "Nhân viên" },
  { code: "RoleEntity", name: "Vai trò" },
  { code: "BranchEntity", name: "Chi nhánh" },
  { code: "DepartmentEntity", name: "Phòng ban" },
  { code: "CompanyEntity", name: "Công ty" },
  { code: "AppReleaseEntity", name: "Bản cập nhật ứng dụng" },
];
export const getLogSubject = (code?: string) =>
  LOG_SUBJECTS.find((s) => s.code === code)?.name ?? code ?? "";
