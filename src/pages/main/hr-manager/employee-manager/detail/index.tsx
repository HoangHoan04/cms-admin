import { enumData } from "@/common/enums";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusTag } from "@/components/ui/status-tag";
import { useEmployeeDetail } from "@/hooks/employee";
import { ArrowLeft, History, Info, Layout } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

export default function DetailEmployeePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useEmployeeDetail(id);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!data) {
    return (
      <BaseView>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-12">
          <p className="font-medium text-muted-foreground">Không tìm thấy thông tin nhân viên</p>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
            <ArrowLeft className="size-3.5" />
            Quay lại
          </Button>
        </div>
      </BaseView>
    );
  }

  const tabs = [
    {
      key: "info",
      title: "Thông tin chi tiết",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="size-4" />
                Thông tin cơ bản
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
                <InfoItem label="Mã nhân viên" value={data.code || "N/A"} />
                <InfoItem label="Họ tên" value={data.fullName || "N/A"} />
                <InfoItem label="Email" value={data.email || "N/A"} />
                <InfoItem label="Số điện thoại" value={data.phone || "N/A"} />
                <InfoItem label="Chức vụ" value={data.position || "N/A"} />
                <InfoItem label="Giới tính" value={data.gender || "N/A"} />
                <InfoItem
                  label="Ngày sinh"
                  value={
                    data.dateOfBirth
                      ? new Date(data.dateOfBirth).toLocaleDateString("vi-VN")
                      : "N/A"
                  }
                />
                <InfoItem
                  label="Ngày vào làm"
                  value={
                    data.hireDate ? new Date(data.hireDate).toLocaleDateString("vi-VN") : "N/A"
                  }
                />
                <InfoItem
                  label="Ngày nghỉ việc"
                  value={
                    data.terminationDate
                      ? new Date(data.terminationDate).toLocaleDateString("vi-VN")
                      : "N/A"
                  }
                />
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

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="size-4" />
                Thông tin tổ chức
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
                <InfoItem label="Công ty" value={data.company?.name || "N/A"} />
                <InfoItem label="Chi nhánh" value={data.branch?.name || "N/A"} />
                <InfoItem label="Phòng ban" value={data.department?.name || "N/A"} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
              <ArrowLeft className="size-3.5" />
              Quay lại danh sách
            </Button>
          </div>
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          functionType="EmployeeEntity"
          functionId={data.id}
          title={`Lịch sử thao tác của nhân viên: ${data.fullName}`}
        />
      ),
    },
  ];

  return <BaseView tabs={tabs} />;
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
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-base font-semibold text-foreground">{value}</span>
    </div>
  );
}
