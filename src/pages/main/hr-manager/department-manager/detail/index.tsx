import { enumData } from "@/common/enums";
import ActionLog from "@/components/layout/ActionLog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDepartmentDetail } from "@/hooks/department";
import { History, Info, Layout } from "lucide-react";

export default function DetailDepartmentSheet({
  open,
  onClose,
  id,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
}) {
  const { data, isLoading } = useDepartmentDetail(id);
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
          <SheetTitle className="text-lg font-bold">
            {data?.name || "Chi tiết phòng ban"}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Spinner className="size-8 text-primary" />
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center p-12 text-muted-foreground">
            Không tìm thấy thông tin phòng ban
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

            <TabsContent value="info" className="p-6 overflow-y-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Layout className="size-4" />
                    Thông tin cơ bản
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <InfoItem label="Mã phòng ban" value={data.code || "N/A"} />
                    <InfoItem label="Tên phòng ban" value={data.name || "N/A"} />
                    <InfoItem
                      label="Mô tả"
                      value={data.description || "N/A"}
                      className="md:col-span-2"
                    />
                    <InfoItem label="Công ty" value={data.company?.name || "N/A"} />
                    <InfoItem label="Chi nhánh" value={data.branch?.name || "N/A"} />
                    <InfoItem label="Phòng ban cha" value={data.parentDepartmentId || "N/A"} />
                    <InfoItem
                      label="Trạng thái"
                      value={
                        <StatusTag
                          severity={data.isDeleted ? "danger" : "success"}
                          value={
                            data.isDeleted
                              ? enumData.STATUS_ISDELETED_FILTER.INACTIVE.name
                              : enumData.STATUS_ISDELETED_FILTER.ACTIVE.name
                          }
                        />
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs" className="flex-1 min-h-0 overflow-y-auto">
              <ActionLog
                functionType="DepartmentEntity"
                functionId={data.id}
                title={`Lịch sử thao tác: ${data.name}`}
              />
            </TabsContent>
          </Tabs>
        )}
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
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}
