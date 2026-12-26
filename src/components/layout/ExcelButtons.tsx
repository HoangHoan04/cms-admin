import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SuccessResponse } from "@/dto";
import { rootApiService } from "@/services";
import { type ExcelColumn, excelService } from "@/services/excel.service";
import { useToast } from "@/store/toastStore";
import { Download, FileDown, FileUp } from "lucide-react";
import { useState } from "react";

interface ExcelButtonsProps<T> {
  columns: ExcelColumn<T>[];
  rows: T[];
  /** Phần cuối tên tệp, ví dụ "chi_nhanh" */
  fileKey: string;
  importEndpoint?: string;
  /** Nhận nguyên phản hồi của máy chủ sau khi nhập xong */
  onImported?: (res: SuccessResponse) => unknown;
}

/** Nút "Nhập Excel" (kèm tải tệp mẫu) và "Xuất Excel" trên tiêu đề trang */
export default function ExcelButtons<T>({
  columns,
  rows,
  fileKey,
  importEndpoint,
  onImported,
}: ExcelButtonsProps<T>) {
  const { showToast } = useToast();
  const [importing, setImporting] = useState(false);

  const handleImport = async () => {
    const file = await excelService.triggerImportDialog();
    if (!file || !importEndpoint) return;
    setImporting(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await rootApiService.post<SuccessResponse>(importEndpoint, body);
      showToast({ type: "success", message: res.message || "Đã nhập xong tệp Excel" });
      await onImported?.(res);
    } catch (err) {
      showToast({
        type: "error",
        message: err instanceof Error ? err.message : "Không nhập được tệp Excel",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <>
      {importEndpoint && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={importing}>
              <FileUp />
              {importing ? "Đang nhập" : "Nhập Excel"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onSelect={() => void handleImport()}>
              <FileUp />
              Chọn tệp để nhập
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => excelService.downloadTemplate(columns, `Mau_nhap_${fileKey}`)}
            >
              <FileDown />
              Tải tệp mẫu
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Button
        variant="outline"
        disabled={!rows.length}
        onClick={() => excelService.exportToExcel(rows, columns, `Danh_sach_${fileKey}`)}
      >
        <Download />
        Xuất Excel
      </Button>
    </>
  );
}
