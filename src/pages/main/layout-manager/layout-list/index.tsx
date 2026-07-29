import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { ZonePreviewSVG } from "@/components/common/ZonePreviewSVG";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { StatusTag } from "@/components/ui/status-tag";
import type { FilterLayoutDto, LayoutDto, PaginationDto } from "@/dto";
import { usePaginationLayout, useToggleLayoutStatus } from "@/hooks/layout";
import { useRouter } from "@/routes/hooks/use-router";
import { Edit, Eye, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";

const initFilter: FilterLayoutDto = {
  name: "",
  orientation: undefined,
  isDeleted: undefined,
};

export default function LayoutManagerPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterLayoutDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterLayoutDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });

  const { data, refetch, total } = usePaginationLayout(pagination);
  const { onToggleStatus } = useToggleLayoutStatus();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterLayoutDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên layout",
      type: "input",
      placeholder: "Nhập tên layout",
      col: 6,
    },
    {
      key: "orientation",
      label: "Hướng màn hình",
      type: "select",
      placeholder: "Chọn hướng",
      options: Object.values(enumData.ORIENTATIONS || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <div className="flex items-center justify-between mb-4">
        <RowActions
          actions={[
            CommonActions.create(
              () =>
                router.push(
                  ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.ADD_LAYOUT.path,
                ),
              "Tạo Layout",
            ),
          ]}
        />
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Làm mới
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {(data || []).map((layout) => (
          <LayoutCard
            key={layout.id}
            layout={layout}
            onView={() =>
              router.push(
                ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.DETAIL_LAYOUT.path.replace(
                  ":id",
                  layout.id,
                ),
              )
            }
            onEdit={() =>
              router.push(
                ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.EDIT_LAYOUT.path.replace(
                  ":id",
                  layout.id,
                ),
              )
            }
            onToggle={async () => {
              await onToggleStatus({
                id: layout.id,
                isDeleted: !layout.isDeleted,
              });
              await refetch();
            }}
          />
        ))}
      </div>

      {total > pagination.take && (
        <div className="mt-4 flex justify-center">
          <Button
            variant="outline"
            onClick={() =>
              handlePageChange(Math.floor(pagination.skip / pagination.take) + 2, pagination.take)
            }
          >
            Xem thêm
          </Button>
        </div>
      )}
    </BaseView>
  );
}

function LayoutCard({
  layout,
  onView,
  onEdit,
  onToggle,
}: {
  layout: LayoutDto;
  onView: () => void;
  onEdit: () => void;
  onToggle: () => void;
}) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
      <div
        className={`relative p-4 ${
          layout.orientation === enumData.ORIENTATIONS.PORTRAIT.code
            ? "aspect-9/16"
            : "aspect-video"
        }`}
      >
        <ZonePreviewSVG zones={layout.zonesJson} orientation={layout.orientation} />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button variant="secondary" size="icon" onClick={onView}>
            <Eye className="size-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={onEdit}>
            <Edit className="size-4" />
          </Button>
          <Button
            variant={layout.isDeleted ? "default" : "destructive"}
            size="icon"
            onClick={onToggle}
          >
            {layout.isDeleted ? <PlusCircle className="size-4" /> : <Trash2 className="size-4" />}
          </Button>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-medium truncate">{layout.name}</h3>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline">{layout.orientation}</Badge>
          <span className="text-xs text-muted-foreground">
            {layout.zonesJson?.length || 0} zones
          </span>
        </div>
      </CardContent>
      <CardFooter className="px-4 pb-4 pt-0">
        <StatusTag
          severity={layout.isDeleted ? "danger" : "success"}
          value={layout.isDeleted ? "Ngưng" : "Hoạt động"}
        />
      </CardFooter>
    </Card>
  );
}
