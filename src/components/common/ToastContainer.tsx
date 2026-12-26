import { cn } from "@/lib/utils";
import { type ToastItem, type ToastType, useToastStore } from "@/store/toastStore";
import { CircleAlert, CircleCheck, Info, type LucideIcon, TriangleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";

const toastStyle: Record<ToastType, { icon: LucideIcon; className: string; title: string }> = {
  success: { icon: CircleCheck, className: "text-ok", title: "Thành công" },
  info: { icon: Info, className: "text-brand-ink", title: "Thông báo" },
  warning: { icon: TriangleAlert, className: "text-warn", title: "Cảnh báo" },
  error: { icon: CircleAlert, className: "text-bad", title: "Lỗi" },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismissToast);
  const [paused, setPaused] = useState(false);
  const { icon: Icon, className, title } = toastStyle[toast.type];
  // Tiêu đề chung chung như "Thành công" không thêm gì cho nội dung
  const heading = toast.title && toast.title !== title && toast.title !== toast.message;

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismiss(toast.id), toast.timeout);
    return () => clearTimeout(timer);
  }, [paused, dismiss, toast.id, toast.timeout]);

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto flex w-80 max-w-full animate-in items-start gap-2.5 rounded-lg border border-border bg-background p-3 shadow-pop fade-in slide-in-from-bottom-2"
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", className)} />
      <div className="min-w-0 flex-1 break-words">
        <span className="sr-only">{title}: </span>
        {heading && <p className="font-semibold">{toast.title}</p>}
        <p className={cn(heading && "text-ink-2")}>{toast.message}</p>
      </div>
      <button
        type="button"
        aria-label="Đóng thông báo"
        onClick={() => dismiss(toast.id)}
        className="rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[9999] flex flex-col gap-2 max-sm:left-4">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
