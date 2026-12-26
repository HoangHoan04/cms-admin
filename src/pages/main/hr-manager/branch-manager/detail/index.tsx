import { InfoList } from "@/components/common/InfoList";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { useBranchDetail } from "@/hooks/branch";
import { Pencil } from "lucide-react";

export default function BranchDetailPanel({
  id,
  onClose,
  onEdit,
}: {
  id: string;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data, isLoading } = useBranchDetail(id);

  return (
    <DetailPanel
      open
      onClose={onClose}
      title={data?.name ?? "Chi nhánh"}
      loading={isLoading}
      notFound={!data && "Không tìm thấy chi nhánh này"}
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: (
            <InfoList
              items={[
                { label: "Mã chi nhánh", value: data?.code, mono: true },
                { label: "Công ty", value: data?.company?.name },
                { label: "Địa chỉ", value: data?.address },
                { label: "Số điện thoại", value: data?.phone },
                { label: "Email", value: data?.email },
                { label: "Múi giờ", value: data?.timezone },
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
          content: <ActionLog functionType="BranchEntity" functionId={id} />,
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
