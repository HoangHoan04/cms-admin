import { InfoList } from "@/components/common/InfoList";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { useDepartmentDetail, useSelectBoxDepartment } from "@/hooks/department";
import { Pencil } from "lucide-react";

export default function DepartmentDetailPanel({
  id,
  onClose,
  onEdit,
}: {
  id: string;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data, isLoading } = useDepartmentDetail(id);
  const { data: departments } = useSelectBoxDepartment();

  return (
    <DetailPanel
      open
      onClose={onClose}
      title={data?.name ?? "Phòng ban"}
      loading={isLoading}
      notFound={!data && "Không tìm thấy phòng ban này"}
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: (
            <InfoList
              items={[
                { label: "Mã phòng ban", value: data?.code, mono: true },
                { label: "Công ty", value: data?.company?.name },
                { label: "Chi nhánh", value: data?.branch?.name },
                {
                  label: "Phòng ban cha",
                  value: data?.parentDepartmentId
                    ? departments?.find((d) => d.id === data.parentDepartmentId)?.name
                    : "Không có",
                },
                { label: "Mô tả", value: data?.description },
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
          content: <ActionLog functionType="DepartmentEntity" functionId={id} />,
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
