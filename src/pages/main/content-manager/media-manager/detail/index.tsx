import { DURATION_AUTO_TYPES, type MediaFileType } from "@/common/enums";
import { formatDurationVi, formatFileSize } from "@/common/helpers";
import { FileTypeBadge } from "@/components/common/FileTypeBadge";
import { MediaPreview } from "@/components/device/Media";
import ActionLog from "@/components/layout/ActionLog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaDetail } from "@/hooks/media";
import { useToast } from "@/store/toastStore";
import { Copy, FileText, History, Info } from "lucide-react";

export default function DetailMediaSheet({
  open,
  onClose,
  id,
  onEdit,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
  onEdit?: (id: string) => void;
}) {
  const { data, isLoading } = useMediaDetail(id);
  const { showToast } = useToast();

  const handleCopyUrl = () => {
    if (!data?.fileUrl) return;
    navigator.clipboard.writeText(data.fileUrl);
    showToast({
      type: "success",
      message: "Đã sao chép URL",
      title: "Thành công",
      timeout: 2000,
    });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:min-w-4xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold truncate">
            {data?.name || "Chi tiết Media"}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Spinner className="size-8 text-primary" />
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center p-12 text-muted-foreground">
            Không tìm thấy thông tin media
          </div>
        ) : (
          <Tabs defaultValue="info" className="flex-1 flex flex-col min-h-0">
            <TabsList variant="line" className="px-6 pt-2 shrink-0">
              <TabsTrigger value="info" className="gap-1.5">
                <Info className="size-4" />
                Thông tin chi tiết
              </TabsTrigger>
              <TabsTrigger value="logs" className="gap-1.5">
                <History className="size-4" />
                Lịch sử thao tác
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="p-6 overflow-y-auto space-y-6">
              <div className="rounded-lg border bg-muted/20 overflow-hidden">
                <MediaPreview media={data} className="rounded-none" />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="size-4" />
                    Thông tin chung
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <InfoItem label="Tên media" value={data.name || "N/A"} />

                  <InfoItem
                    label="URL"
                    value={
                      <div className="flex items-center gap-2">
                        <span className="text-xs break-all">{data.fileUrl || "N/A"}</span>
                        {data.fileUrl && (
                          <Button
                            variant="outline"
                            size="icon"
                            className="shrink-0 size-7"
                            onClick={handleCopyUrl}
                          >
                            <Copy className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    }
                  />

                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <InfoItem
                      label="Loại file"
                      value={<FileTypeBadge fileType={data.fileType || ""} />}
                    />
                    <InfoItem label="Dung lượng" value={formatFileSize(data.fileSize)} />
                    {DURATION_AUTO_TYPES.includes((data.fileType || "") as MediaFileType) && (
                      <InfoItem
                        label="Thời lượng"
                        value={formatDurationVi(data.duration)}
                        className="col-span-2"
                      />
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Loại file, dung lượng và thời lượng được lấy tự động từ tệp gốc, không thể chỉnh
                    sửa thủ công.
                  </p>

                  <InfoItem label="SHA-256 (tuỳ chọn)" value={data.checksum || "N/A"} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs" className="flex-1 min-h-0 overflow-y-auto">
              <ActionLog
                functionType="MediaEntity"
                functionId={data.id}
                title={`Lịch sử thao tác: ${data.name}`}
              />
            </TabsContent>
          </Tabs>
        )}

        <div className="flex flex-col gap-2 sm:flex-row px-6 py-4 border-t bg-background shrink-0">
          <Button variant="outline" onClick={onClose} className="sm:flex-1">
            Đóng
          </Button>
          <Button
            onClick={() => {
              if (data?.id) onEdit?.(data.id);
            }}
            className="sm:flex-1"
          >
            Sửa
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function InfoItem({
  label,
  value,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground wrap-break-word">{value}</span>
    </div>
  );
}
