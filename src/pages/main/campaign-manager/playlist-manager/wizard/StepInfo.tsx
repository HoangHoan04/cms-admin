import { enumData } from "@/common/enums";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { LayoutMini, layoutRatio } from "@/components/common/LayoutPreview";
import { Segmented } from "@/components/common/Segmented";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { CreatePlaylistDto, LayoutSelectDto } from "@/dto";
import { useSelectBoxLayout } from "@/hooks/layout";
import { cn } from "@/lib/utils";
import { LayoutTemplate } from "lucide-react";
import { useState } from "react";

const orientations = [
  { value: "", label: "Tất cả" },
  { value: enumData.ORIENTATIONS.LANDSCAPE.code, label: "Ngang" },
  { value: enumData.ORIENTATIONS.PORTRAIT.code, label: "Dọc" },
];

export default function StepInfo({
  value,
  onChange,
  showErrors,
  note,
}: {
  value: CreatePlaylistDto;
  onChange: (value: CreatePlaylistDto) => void;
  showErrors: boolean;
  note?: string;
}) {
  const { data: layouts = [], isLoading } = useSelectBoxLayout();
  const [orientation, setOrientation] = useState("");
  const shown = layouts.filter((l) => !orientation || l.orientation === orientation);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-10">
      <div className="mx-auto flex w-full max-w-[860px] flex-1 flex-col gap-7">
        <Field
          label="Tên danh sách phát"
          htmlFor="playlist-name"
          required
          className="max-w-[460px]"
          error={showErrors && !value.name.trim() && "Hãy nhập tên danh sách phát"}
        >
          <Input
            id="playlist-name"
            autoFocus
            value={value.name}
            placeholder="Ví dụ: Tết 2027"
            onChange={(e) => onChange({ ...value, name: e.target.value })}
          />
        </Field>

        <section className="flex flex-1 flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <Field
              label="Bố cục màn hình"
              required
              hint={note}
              error={showErrors && !value.layoutId && "Hãy chọn một bố cục"}
            >
              {null}
            </Field>
            <Segmented
              label="Chiều màn hình"
              options={orientations}
              value={orientation}
              onChange={setOrientation}
            />
          </div>
          {isLoading ? (
            <Spinner className="mx-auto my-16 size-5 text-muted-foreground" />
          ) : shown.length ? (
            <div
              role="radiogroup"
              aria-label="Bố cục màn hình"
              className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {shown.map((layout) => (
                <LayoutCard
                  key={layout.id}
                  layout={layout}
                  selected={layout.id === value.layoutId}
                  onSelect={() => onChange({ ...value, layoutId: layout.id })}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={LayoutTemplate} title="Chưa có bố cục nào ở chiều này" />
          )}
        </section>
      </div>
    </div>
  );
}

function LayoutCard({
  layout,
  selected,
  onSelect,
}: {
  layout: LayoutSelectDto;
  selected: boolean;
  onSelect: () => void;
}) {
  const size = layout.width && layout.height ? `${layout.width} × ${layout.height}, ` : "";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "rounded-lg border p-3 text-left",
        selected ? "border-primary ring-1 ring-primary" : "border-border hover:border-line-strong",
      )}
    >
      <span className="grid h-[92px] place-items-center rounded-md bg-surface-2">
        <LayoutMini layout={layout} height={layoutRatio(layout) < 1 ? 78 : 70} />
      </span>
      <span className="mt-2.5 block truncate font-semibold">{layout.name}</span>
      <span className="mt-1 block text-xs text-muted-foreground">
        {size}
        {layout.zonesJson?.length ?? 0} vùng
      </span>
    </button>
  );
}
