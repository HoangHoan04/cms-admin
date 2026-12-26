import { Field } from "@/components/common/Field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { type ConfirmOptions, useConfirmStore } from "./confirm";

/** Hộp thoại xác nhận của cả ứng dụng, gọi qua `useConfirm()` */
export default function ConfirmHost() {
  const { current, open, close } = useConfirmStore();
  const [busy, setBusy] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && !busy && close()}>
      <AlertDialogContent>
        {current && (
          <ConfirmBody options={current} busy={busy} setBusy={setBusy} onDone={close} />
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface ConfirmBodyProps {
  options: ConfirmOptions;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onDone: () => void;
}

function ConfirmBody({ options, busy, setBusy, onDone }: ConfirmBodyProps) {
  const { title, message, confirmText = "Xác nhận", destructive, reason } = options;
  const [value, setValue] = useState("");

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await options.onConfirm(value.trim());
      onDone();
    } catch {
      // Hook gọi API đã báo lỗi, giữ hộp thoại để người dùng thử lại
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription asChild={typeof message !== "string"}>
          {typeof message === "string" ? message : <div>{message}</div>}
        </AlertDialogDescription>
      </AlertDialogHeader>
      {reason && (
        <Field label={reason.label} htmlFor="confirm-reason" required={reason.required}>
          <Textarea
            id="confirm-reason"
            rows={3}
            autoFocus
            value={value}
            placeholder={reason.placeholder}
            onChange={(e) => setValue(e.target.value)}
          />
        </Field>
      )}
      <AlertDialogFooter>
        <AlertDialogCancel disabled={busy}>Huỷ</AlertDialogCancel>
        <Button
          variant={destructive ? "destructive" : "default"}
          disabled={busy || (reason?.required && !value.trim())}
          onClick={handleConfirm}
        >
          {busy && <Spinner />}
          {confirmText}
        </Button>
      </AlertDialogFooter>
    </>
  );
}
