import { enumData } from "@/common/enums";
import { formatDate } from "@/common/helpers";
import { LayoutMini, layoutRatio, layoutSizeText } from "@/components/common/LayoutPreview";
import { Segmented } from "@/components/common/Segmented";
import { useConfirm } from "@/components/layout/confirm";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type RowAction } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { FilterLayoutDto, LayoutDto } from "@/dto";
import { usePaginationLayout, useToggleLayoutStatus } from "@/hooks/layout";
import { useTableList } from "@/hooks/table-list";
import { cn } from "@/lib/utils";
import { Eye, LayoutTemplate, Pencil, Plus, Power, PowerOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { layoutPaths } from "./paths";

const orientationOptions = [
  { value: "", label: "Tất cả" },
  ...Object.values(enumData.ORIENTATIONS).map((o) => ({ value: o.code as string, label: o.name })),
];

const filterFields: FilterField[] = [
  activeFilterField,
  { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên bố cục" },
];

export default function LayoutManagerPage() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const list = useTableList<FilterLayoutDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationLayout(list.params);
  const { onToggleStatus } = useToggleLayoutStatus();

  const rowActions: RowAction<LayoutDto>[] = [
    {
      key: "view",
      label: "Xem chi tiết",
      icon: Eye,
      onClick: (row) => navigate(layoutPaths.detail(row.id)),
    },
    {
      key: "edit",
      label: "Chỉnh sửa",
      icon: Pencil,
      visible: (row) => !row.isDeleted,
      onClick: (row) => navigate(layoutPaths.edit(row.id)),
    },
    {
      key: "on",
      label: "Bật lại",
      icon: Power,
      visible: (row) => !!row.isDeleted,
      onClick: (row) => void onToggleStatus({ id: row.id, isDeleted: false }),
    },
    {
      key: "off",
      label: "Ngưng hoạt động",
      icon: PowerOff,
      destructive: true,
      visible: (row) => !row.isDeleted,
      onClick: (row) =>
        confirm({
          title: `Ngưng bố cục ${row.name}?`,
          message: "Bố cục không còn chọn được khi tạo danh sách phát mới.",
          confirmText: "Ngưng hoạt động",
          destructive: true,
          onConfirm: () => onToggleStatus({ id: row.id, isDeleted: true }),
        }),
    },
  ];

  const addButton = (
    <Button asChild>
      <Link to={layoutPaths.add}>
        <Plus />
        Tạo bố cục
      </Link>
    </Button>
  );

  return (
    <BaseView actions={addButton}>
      <FilterCustom
        fields={filterFields}
        list={list}
        start={
          <Segmented
            label="Chiều màn hình"
            options={orientationOptions}
            value={list.filter.orientation ?? ""}
            onChange={(o) => list.setFilter({ orientation: o || undefined })}
          />
        }
      />
      <TableCustom
        unit="bố cục"
        data={data}
        total={total}
        columns={[]}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        rowActions={rowActions}
        cardGridClassName="grid-cols-[repeat(auto-fill,minmax(270px,1fr))]"
        card={(row, menu) => (
          <article
            className={cn(
              "relative rounded-lg border border-border hover:border-line-strong",
              row.isDeleted && "opacity-60",
            )}
          >
            <Link to={layoutPaths.detail(row.id)} className="block">
              <span className="grid h-[210px] place-items-center rounded-t-lg border-b border-border bg-surface-2">
                <LayoutMini
                  layout={row}
                  labels
                  height={layoutRatio(row) > 1 ? 220 / layoutRatio(row) : 170}
                />
              </span>
              <span className="block px-4 pt-3 pr-12 pb-3.5">
                <span className="block truncate font-semibold">{row.name}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {layoutSizeText(row)}, tạo {formatDate(row.createdAt)}
                </span>
              </span>
            </Link>
            <div className="absolute right-2.5 bottom-4">{menu}</div>
          </article>
        )}
        empty={{
          icon: LayoutTemplate,
          description: "Chia màn hình thành các vùng, mỗi vùng phát một dãy media riêng.",
          action: addButton,
        }}
      />
    </BaseView>
  );
}
