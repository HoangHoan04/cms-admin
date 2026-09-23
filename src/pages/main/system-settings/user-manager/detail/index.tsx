import { enumData } from "@/common/enums";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import ActionLog from "@/components/layout/ActionLog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRolesByUser, useSelectBoxRole } from "@/hooks/role";
import { useUserDetail } from "@/hooks/user";
import { History, Info, Layout, ShieldCheck } from "lucide-react";

export default function DetailUserSheet({
  open,
  onClose,
  id,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
}) {
  const { data, isLoading } = useUserDetail(id);
  const { data: userRoleIds } = useRolesByUser(data?.employee?.id || "");
  const { data: allRoles } = useSelectBoxRole();

  const userRoles = allRoles?.filter((role) => (userRoleIds || []).includes(role.id)) || [];

  if (isLoading) {
    return <LoadingScreen />;
  }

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
            {data?.fullName || data?.username || "Chi tiết người dùng"}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Spinner className="size-8 text-primary" />
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center p-12 text-muted-foreground">
            Không tìm thấy thông tin người dùng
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

            <TabsContent value="info" className="p-6 overflow-y-auto flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Layout className="size-4" />
                    Thông tin cơ bản
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <InfoItem label="Tên đăng nhập" value={data.username || "N/A"} />
                    <InfoItem label="Họ tên" value={data.fullName || "N/A"} />
                    <InfoItem label="Email" value={data.email || "N/A"} />
                    <InfoItem label="Số điện thoại" value={data.phone || "N/A"} />

                    <InfoItem label="Nhân viên liên kết" value={data.employee?.fullName || "N/A"} />
                    <InfoItem
                      label="Đăng nhập lần cuối"
                      value={
                        data.lastLoginAt
                          ? new Date(data.lastLoginAt).toLocaleString("vi-VN")
                          : "Chưa đăng nhập"
                      }
                    />
                    <InfoItem
                      label="Quyền quản trị"
                      value={
                        data.isAdmin ? (
                          <span className="text-yellow-500 font-bold">Admin</span>
                        ) : (
                          <span className="text-muted-foreground">Người dùng thường</span>
                        )
                      }
                    />
                    <InfoItem
                      label="Trạng thái hoạt động"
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

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="size-4" />
                    Vai trò được gán
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {userRoles.length === 0 ? (
                    <span className="text-sm text-muted-foreground">Chưa được gán vai trò nào</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {userRoles.map((role) => (
                        <Badge key={role.id} variant="secondary">
                          {role.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs" className="flex-1 min-h-0 overflow-y-auto">
              <ActionLog
                functionType="UserEntity"
                functionId={data.id}
                title={`Lịch sử thao tác: ${data.fullName || data.username}`}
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
