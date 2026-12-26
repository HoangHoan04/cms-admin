import { ROUTES } from "@/common/constants";
import { Button } from "@/components/ui/button";
import { RotateCw } from "lucide-react";
import StatusPage from "./StatusPage";

interface ServerErrorProps {
  error?: Error | null;
  onReset: () => void;
}

export default function ServerError({ error, onReset }: ServerErrorProps) {
  return (
    <div className="h-full overflow-auto">
      <StatusPage
        code="500"
        title="Trang gặp sự cố"
        description="Dữ liệu đã lưu không bị ảnh hưởng. Thử tải lại, nếu vẫn lỗi hãy báo cho quản trị viên."
      >
        <Button variant="outline" asChild>
          <a href={ROUTES.MAIN.HOME.path}>Về Tổng quan</a>
        </Button>
        <Button onClick={onReset}>
          <RotateCw />
          Thử lại
        </Button>
        {error?.message && (
          <details className="w-full max-w-lg text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer text-center">Chi tiết lỗi</summary>
            <pre className="mt-2 rounded-md bg-surface-2 p-3 whitespace-pre-wrap">
              {error.message}
            </pre>
          </details>
        )}
      </StatusPage>
    </div>
  );
}
