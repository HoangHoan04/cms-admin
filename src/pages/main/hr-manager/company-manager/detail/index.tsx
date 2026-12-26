import { InfoList } from "@/components/common/InfoList";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { useCompanyDetail } from "@/hooks/company";
import { Pencil } from "lucide-react";

export default function CompanyDetailPanel({
  id,
  onClose,
  onEdit,
}: {
  id: string;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data, isLoading } = useCompanyDetail(id);

  return (
    <DetailPanel
      open
      onClose={onClose}
      title={data?.name ?? "Công ty"}
      loading={isLoading}
      notFound={!data && "Không tìm thấy công ty này"}
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: (
            <InfoList
              items={[
                { label: "Mã công ty", value: data?.code, mono: true },
                { label: "Địa chỉ", value: data?.address },
                { label: "Số điện thoại", value: data?.phone },
                { label: "Email", value: data?.email },
                {
                  label: "Hoạt động",
                  value: (
                    <StatusTag
                      tone={data?.isDeleted ? "off" : "ok"}
                      value={data?.isDeleted ? "Đã tắt" : "Đang bật"}
                    />
                  ),
                },
              ]}
            />
          ),
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: <ActionLog functionType="CompanyEntity" functionId={id} />,
        },
      ]}
      footer={
        <Button variant="outline" onClick={onEdit}>
          <Pencil />
          Chỉnh sửa
        </Button>
      }
    />
  );
}
