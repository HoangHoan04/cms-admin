import { enumData } from "@/common/enums";
import { formatDate } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { EmptyState } from "@/components/common/EmptyState";
import { InfoList } from "@/components/common/InfoList";
import { LayoutMini, layoutRatio, layoutSize } from "@/components/common/LayoutPreview";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import type { LayoutDto } from "@/dto";
import { useLayoutDetail, useToggleLayoutStatus } from "@/hooks/layout";
import { LayoutTemplate, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { layoutPaths } from "./paths";

export default function DetailLayoutPage() {
  const { id } = useParams();
  const { data: layout, isLoading } = useLayoutDetail(id);

  if (isLoading) return <BaseView isLoading />;
  if (!layout) {
    return (
      <BaseView>
        <EmptyState icon={LayoutTemplate} title="Không tìm thấy bố cục này">
          <Button variant="outline" asChild>
            <Link to={layoutPaths.list}>Về danh sách</Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }

  return (
    <BaseView
      title={layout.name}
      className="flex flex-col"
      actions={
        !layout.isDeleted && (
          <Button asChild>
            <Link to={layoutPaths.edit(layout.id)}>
              <Pencil />
              Chỉnh sửa
            </Link>
          </Button>
        )
      }
      tabs={[
        { key: "info", title: "Bố cục", content: <LayoutInfo layout={layout} /> },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: (
            <div className="w-full max-w-3xl p-5">
              <ActionLog functionType="LayoutEntity" functionId={layout.id} />
            </div>
          ),
        },
      ]}
    />
  );
}

function LayoutInfo({ layout }: { layout: LayoutDto }) {
  const { onToggleStatus } = useToggleLayoutStatus();
  const { width, height } = layoutSize(layout);
  const ratio = layoutRatio(layout);

  return (
    <div className="flex flex-1 max-lg:flex-col">
      <div className="grid min-h-[320px] min-w-0 flex-1 place-items-center bg-surface-2 p-8">
        <LayoutMini
          layout={layout}
          labels
          height={ratio > 1 ? 700 / ratio : 520}
          className="h-auto max-h-full w-full max-w-[700px]"
        />
      </div>
      <aside className="flex shrink-0 flex-col gap-5 border-border p-5 max-lg:border-t lg:w-[300px] lg:border-l">
        <InfoList
          title="Thông tin"
          items={[
            { label: "Hướng", value: enumData.ORIENTATIONS[layout.orientation]?.name },
            { label: "Kích thước", value: `${width} × ${height}` },
            { label: "Số vùng", value: layout.zonesJson.length },
            {
              label: "Hoạt động",
              value: (
                <span className="flex items-center gap-2">
                  <ActiveSwitch
                    active={!layout.isDeleted}
                    name={`bố cục ${layout.name}`}
                    offMessage="Bố cục không còn chọn được khi tạo danh sách phát mới."
                    onToggle={() => onToggleStatus({ id: layout.id, isDeleted: !layout.isDeleted })}
                  />
                  {layout.isDeleted ? "Đã tắt" : "Đang bật"}
                </span>
              ),
            },
            { label: "Ngày tạo", value: formatDate(layout.createdAt) },
            {
              label: "Cập nhật",
              value: layout.updatedAt ? formatDate(layout.updatedAt) : undefined,
            },
          ]}
        />
        <InfoList
          title="Vùng"
          items={layout.zonesJson.map((z, i) => ({
            label: z.label || `Vùng ${i + 1}`,
            value: `${Math.round((z.width / 100) * width)} × ${Math.round((z.height / 100) * height)}`,
          }))}
        />
      </aside>
    </div>
  );
}
