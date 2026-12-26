import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import type { ComponentProps } from "react";
import { FormCustom } from "./FormCustom";

interface FormDialogProps extends Omit<ComponentProps<typeof FormCustom>, "onCancel"> {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Đang tải dữ liệu cần sửa */
  loading?: boolean;
}

/** Biểu mẫu ngắn trong hộp thoại giữa màn hình */
export default function FormDialog({ open, onClose, title, loading, ...form }: FormDialogProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && !form.saving && onClose()}>
      <SheetContent variant="modal">
        <SheetHeader>
          <SheetTitle className="text-lg">{title}</SheetTitle>
        </SheetHeader>
        {loading ? (
          <div className="grid h-48 place-items-center">
            <Spinner className="size-5 text-muted-foreground" />
          </div>
        ) : (
          <FormCustom {...form} onCancel={onClose} />
        )}
      </SheetContent>
    </Sheet>
  );
}
