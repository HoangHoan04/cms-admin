import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EmployeeAccountDto } from "@/dto";
import { type ExcelColumn, excelService } from "@/services/excel.service";
import { useToast } from "@/store/toastStore";
import { Copy, Download } from "lucide-react";

const columns: ExcelColumn<EmployeeAccountDto>[] = [
  { header: "Tên đăng nhập", key: "username" },
  { header: "Mật khẩu", key: "password" },
];

/** Hiện mật khẩu ban đầu của nhân viên mới. Không đóng khi bấm ra ngoài, vì đóng là mất. */
export function NewAccountsDialog({
  accounts,
  onClose,
}: {
  accounts: EmployeeAccountDto[];
  onClose: () => void;
}) {
  const { showToast } = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        accounts.map((a) => `Tên đăng nhập: ${a.username}\nMật khẩu: ${a.password}`).join("\n\n"),
      );
      showToast({ type: "success", message: "Đã chép" });
    } catch {
      showToast({ type: "error", message: "Trình duyệt không cho chép, hãy chép tay" });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="sm:max-w-[420px]"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {accounts.length > 1
              ? `Tài khoản của ${accounts.length} nhân viên mới`
              : "Tài khoản của nhân viên mới"}
          </DialogTitle>
          <DialogDescription>
            Mật khẩu chỉ hiện một lần này. Gửi cho nhân viên và nhắc họ đổi sau khi đăng nhập.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[50vh] overflow-y-auto rounded-md border">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th className="px-4 pt-3 pb-1 font-normal">Tên đăng nhập</th>
                <th className="px-4 pt-3 pb-1 font-normal">Mật khẩu</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {accounts.map((a) => (
                <tr key={a.username} className="border-t">
                  <td className="px-4 py-2 break-all">{a.username}</td>
                  <td className="px-4 py-2 break-all">{a.password}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DialogFooter>
          {accounts.length > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                excelService.exportToExcel(accounts, columns, "Tai_khoan_nhan_vien_moi")
              }
            >
              <Download /> Tải tệp Excel
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => void copy()}>
            <Copy /> Chép
          </Button>
          <Button type="button" onClick={onClose}>
            Đã lưu mật khẩu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
