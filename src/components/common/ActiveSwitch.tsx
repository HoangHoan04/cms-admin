import { useConfirm } from "@/components/layout/confirm";
import { Switch } from "@/components/ui/switch";
import type { ReactNode } from "react";

interface ActiveSwitchProps {
  active: boolean;
  /** Tên của mục, dùng trong câu hỏi xác nhận */
  name: string;
  /** Điều gì xảy ra khi tắt */
  offMessage?: ReactNode;
  disabled?: boolean;
  onToggle: () => unknown;
}

/** Công tắc cột "Hoạt động". Chỉ hỏi lại khi tắt. */
export function ActiveSwitch({ active, name, offMessage, disabled, onToggle }: ActiveSwitchProps) {
  const confirm = useConfirm();

  return (
    <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
      <Switch
        checked={active}
        disabled={disabled}
        aria-label={`Hoạt động: ${name}`}
        onCheckedChange={(next) => {
          if (next) {
            void Promise.resolve(onToggle()).catch(() => undefined);
            return;
          }
          confirm({
            title: `Ngưng hoạt động ${name}?`,
            message: offMessage ?? "Bạn có thể bật lại bất cứ lúc nào.",
            confirmText: "Ngưng hoạt động",
            destructive: true,
            onConfirm: onToggle,
          });
        }}
      />
    </span>
  );
}
