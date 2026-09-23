import { enumData } from "@/common/enums";
import { formatTime } from "@/common/helpers/formatHelper";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { StatusTag } from "@/components/ui/status-tag";
import { useTimeSlotDetail } from "@/hooks/time-slot";

export default function DetailTimeSlotSheet({
  open,
  onClose,
  id,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
}) {
  const { data, isLoading } = useTimeSlotDetail(id);

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-full sm:min-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Chi tiết khung giờ phát</SheetTitle>
        </SheetHeader>

        {isLoading || !data ? (
          <LoadingScreen />
        ) : (
          <div className="space-y-4 p-6 text-sm">
            <div>
              <p className="text-muted-foreground">Tên</p>
              <p className="font-medium">{data.name}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted-foreground">Bắt đầu</p>
                <p className="font-medium">{formatTime(data.startTime, "HH:mm")}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Kết thúc</p>
                <p className="font-medium">{formatTime(data.endTime, "HH:mm")}</p>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground">Mô tả</p>
              <p className="font-medium">{data.description || "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Trạng thái</p>
              <StatusTag
                severity={data.isDeleted ? "danger" : "success"}
                value={
                  data.isDeleted
                    ? enumData.STATUS_ISDELETED_FILTER.INACTIVE.name
                    : enumData.STATUS_ISDELETED_FILTER.ACTIVE.name
                }
              />
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
