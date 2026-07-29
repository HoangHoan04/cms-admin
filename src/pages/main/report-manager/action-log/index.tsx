import BaseView from "@/components/layout/BaseView";
import { FileText } from "lucide-react";

export default function ActionLogManagerPage() {
  return (
    <BaseView>
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 border border-dashed border-border rounded-2xl bg-card">
        <FileText className="size-16 text-primary mb-4 animate-pulse" />
        <h1 className="text-2xl font-bold text-card-foreground mb-2">Nhật ký hệ thống</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Theo dõi nhật ký hoạt động (Action Logs) của quản trị viên và người dùng trong việc tạo,
          sửa, xóa các tài nguyên trên hệ thống CMS.
        </p>
      </div>
    </BaseView>
  );
}
