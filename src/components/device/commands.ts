import { useConfirm } from "@/components/layout/confirm";
import type { DeviceDto } from "@/dto";
import { useSendDeviceCommand } from "@/hooks/device";
import {
  Camera,
  CloudDownload,
  Eraser,
  type LucideIcon,
  Power,
  PowerOff,
  RefreshCw,
  RotateCw,
} from "lucide-react";

export type DeviceCommandCode =
  "SCREENSHOT" | "SYNC_NOW" | "REBOOT" | "CLEAR_CACHE" | "UPDATE_APP" | "POWER_ON" | "POWER_OFF";

interface DeviceCommandMeta {
  label: string;
  icon: LucideIcon;
  /** Có câu này thì phải xác nhận trước khi gửi */
  confirm?: string;
  destructive?: boolean;
}

export const deviceCommands: Record<DeviceCommandCode, DeviceCommandMeta> = {
  SCREENSHOT: { label: "Chụp màn hình", icon: Camera },
  SYNC_NOW: { label: "Đồng bộ ngay", icon: RefreshCw },
  REBOOT: {
    label: "Khởi động lại",
    icon: RotateCw,
    confirm: "Màn hình sẽ tắt nội dung khoảng một phút trong lúc khởi động lại.",
  },
  CLEAR_CACHE: {
    label: "Xoá bộ nhớ đệm",
    icon: Eraser,
    confirm: "Màn hình phải tải lại toàn bộ media đã lưu trong máy.",
  },
  UPDATE_APP: {
    label: "Cập nhật ứng dụng",
    icon: CloudDownload,
    confirm: "Ứng dụng tự khởi động lại sau khi tải xong bản mới.",
  },
  POWER_ON: { label: "Bật màn hình", icon: Power },
  POWER_OFF: {
    label: "Tắt màn hình",
    icon: PowerOff,
    confirm: "Màn hình ngừng hiện nội dung cho tới khi được bật lại.",
    destructive: true,
  },
};

type Target = Pick<DeviceDto, "id" | "name">;

/** Gửi một lệnh tới một hoặc nhiều màn hình, hỏi lại với lệnh làm gián đoạn phát */
export const useDeviceCommand = () => {
  const confirm = useConfirm();
  const { onSendCommand, isLoading } = useSendDeviceCommand();

  const run = (code: DeviceCommandCode, targets: Target[]) => {
    const meta = deviceCommands[code];
    const send = async () => {
      // Gửi lần lượt để không vượt giới hạn số yêu cầu mỗi giây của máy chủ
      for (const t of targets) await onSendCommand({ deviceId: t.id, commandType: code });
    };
    if (!meta.confirm) return void send().catch(() => undefined);
    confirm({
      title: `${meta.label} ${targets.length > 1 ? `${targets.length} màn hình` : targets[0].name}?`,
      message: meta.confirm,
      confirmText: meta.label,
      destructive: meta.destructive,
      onConfirm: send,
    });
  };

  return { run, isLoading };
};
