import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CircleHelp } from "lucide-react";
import RailButton from "./RailButton";

const shortcuts = [
  { keys: "Ctrl K", label: "Tìm trang, màn hình hoặc chạy lệnh" },
  { keys: "Esc", label: "Đóng bảng chi tiết, hộp thoại" },
];

const steps = [
  "Mở ứng dụng Ledio trên màn hình cần kết nối.",
  "Vào Màn hình, bấm Kết nối thiết bị rồi nhập mã 6 số.",
  "Tạo danh sách phát, gửi duyệt, sau đó đặt lịch.",
];

export default function HelpMenu() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <RailButton aria-label="Trợ giúp">
          <CircleHelp />
        </RailButton>
      </PopoverTrigger>
      <PopoverContent side="right" align="end" sideOffset={8} className="w-80 gap-4">
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">Bắt đầu nhanh</h2>
          <ol className="flex list-decimal flex-col gap-1.5 pl-4 text-ink-2">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">Phím tắt</h2>
          {shortcuts.map((s) => (
            <div key={s.keys} className="flex items-center justify-between gap-3 text-ink-2">
              {s.label}
              <kbd className="shrink-0 rounded-sm border border-border bg-surface-2 px-1.5 font-sans text-xs">
                {s.keys}
              </kbd>
            </div>
          ))}
        </section>
      </PopoverContent>
    </Popover>
  );
}
