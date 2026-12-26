import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { Maximize2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { ViewTabs, type ViewTab } from "./BaseView";

interface DetailPanelProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  loading?: boolean;
  /** Hiện khi tải xong mà không có dữ liệu */
  notFound?: string | false;
  /** Phần đầu cố định phía trên các tab */
  header?: ReactNode;
  tabs?: ViewTab[];
  children?: ReactNode;
  footer?: ReactNode;
  /** Trang đầy đủ của cùng nội dung */
  fullPath?: string;
  className?: string;
}

/** Khung chi tiết trượt ra từ bên phải, danh sách phía sau vẫn giữ nguyên */
export default function DetailPanel({
  open,
  onClose,
  title,
  loading,
  notFound,
  header,
  tabs,
  children,
  footer,
  fullPath,
  className,
}: DetailPanelProps) {
  const [active, setActive] = useState(tabs?.[0]?.key ?? "");
  const current = tabs?.find((t) => t.key === active) ?? tabs?.[0];

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className={cn("w-full data-[side=right]:w-full", className)}>
        <SheetHeader>
          <SheetTitle className="truncate">{title}</SheetTitle>
          {fullPath && (
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              className="absolute top-2.5 right-11 text-muted-foreground"
            >
              <Link to={fullPath} aria-label="Mở trang đầy đủ">
                <Maximize2 />
              </Link>
            </Button>
          )}
        </SheetHeader>
        {loading ? (
          <div className="grid flex-1 place-items-center">
            <Spinner className="size-5 text-muted-foreground" />
          </div>
        ) : notFound ? (
          <p className="grid flex-1 place-items-center p-10 text-muted-foreground">{notFound}</p>
        ) : (
          <>
            {header && <div className="shrink-0 px-5 pt-5 pb-3">{header}</div>}
            {tabs && current && (
              <ViewTabs tabs={tabs} active={current.key} onChange={setActive} />
            )}
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4">
              {current?.content}
              {children}
            </div>
            {footer && (
              <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border px-5 py-3">
                {footer}
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
