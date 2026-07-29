import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forwardRef, useImperativeHandle, useState } from "react";

import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export interface ActionConfirmRef {
  show: () => void;
  hide: () => void;
}

interface ActionConfirmProps {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  type?: "info" | "success" | "error" | "warning";
  withReason?: boolean;
  isRequireReason?: boolean;
  onConfirm?: (reason?: string) => void;
  onCancel?: () => void;
}

export const ActionConfirm = forwardRef<ActionConfirmRef, ActionConfirmProps>(
  (
    {
      title = "Xác nhận",
      message = "Bạn có chắc chắn muốn thực hiện hành động này?",
      confirmText = "Xác nhận",
      cancelText = "Hủy",
      variant = "default",
      type,
      withReason = false,
      isRequireReason = false,
      onConfirm,
      onCancel,
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const typeConfigs = {
      info: {
        icon: Info,
        color: "text-blue-500",
        titleColor: "text-blue-600 dark:text-blue-400",
        borderColor: "border-l-4 border-l-blue-500",
        btnClass:
          "bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-700",
      },
      success: {
        icon: CheckCircle2,
        color: "text-emerald-500",
        titleColor: "text-emerald-600 dark:text-emerald-400",
        borderColor: "border-l-4 border-l-emerald-500",
        btnClass:
          "bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700",
      },
      error: {
        icon: AlertOctagon,
        color: "text-red-500",
        titleColor: "text-red-600 dark:text-red-400",
        borderColor: "border-l-4 border-l-red-500",
        btnClass: "bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-700",
      },
      warning: {
        icon: AlertTriangle,
        color: "text-amber-500",
        titleColor: "text-amber-600 dark:text-amber-400",
        borderColor: "border-l-4 border-l-amber-500",
        btnClass:
          "bg-amber-500 hover:bg-amber-600 text-black dark:bg-amber-500 dark:hover:bg-amber-600",
      },
    };

    const resolvedType = type || (variant === "destructive" ? "error" : "info");
    const {
      icon: TypeIcon,
      color: iconColor,
      titleColor,
      borderColor,
      btnClass,
    } = typeConfigs[resolvedType] || typeConfigs.info;
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    useImperativeHandle(ref, () => ({
      show: () => setOpen(true),
      hide: () => setOpen(false),
    }));

    const handleConfirm = async () => {
      if (isRequireReason && !reason.trim()) return;
      setLoading(true);
      try {
        await onConfirm?.(withReason ? reason : undefined);
        setOpen(false);
        setReason("");
      } finally {
        setLoading(false);
      }
    };

    const handleCancel = () => {
      setOpen(false);
      setReason("");
      onCancel?.();
    };

    return (
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className={borderColor}>
          <AlertDialogHeader>
            <AlertDialogTitle className={`flex items-center gap-2 ${titleColor}`}>
              {TypeIcon && <TypeIcon className={`size-5 ${iconColor}`} />}
              <span>{title}</span>
            </AlertDialogTitle>
            <AlertDialogDescription>{message}</AlertDialogDescription>
          </AlertDialogHeader>

          {withReason && (
            <div className="space-y-2">
              <Label htmlFor="confirm-reason" className="text-xs font-medium">
                Lý do {isRequireReason && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="confirm-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Nhập lý do..."
                className="w-full"
              />
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading} onClick={handleCancel}>
              {cancelText}
            </AlertDialogCancel>
            <AlertDialogAction
              className={btnClass}
              disabled={loading || (isRequireReason && !reason.trim())}
              onClick={handleConfirm}
            >
              {loading ? "Đang xử lý..." : confirmText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  },
);

ActionConfirm.displayName = "ActionConfirm";
