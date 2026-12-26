import { Field } from "@/components/common/Field";
import { SelectBox } from "@/components/common/SelectBox";
import { MediaThumb } from "@/components/media/MediaThumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlaylistItemDto, ZoneDto } from "@/dto";
import { MousePointerClick, Trash2 } from "lucide-react";
import { useState } from "react";

const MAX_SECONDS = 86400;

/** Thuộc tính của media đang chọn trong danh sách phát */
export default function ItemInspector({
  item,
  zones,
  order,
  count,
  fixedDuration,
  onZone,
  onDuration,
  onOrder,
  onRemove,
}: {
  item?: PlaylistItemDto;
  zones: ZoneDto[];
  order: number;
  count: number;
  /** Video và âm thanh luôn phát hết thời lượng gốc */
  fixedDuration: boolean;
  onZone: (zoneId: string) => void;
  onDuration: (seconds: number) => void;
  onOrder: (order: number) => void;
  onRemove: () => void;
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-border p-4 max-lg:border-t lg:w-[240px] lg:border-l">
      <h2 className="font-semibold">Media đang chọn</h2>
      {item ? (
        <>
          <div>
            <MediaThumb media={item.media} className="aspect-video w-full rounded-md" />
            <p className="mt-2 font-medium break-words">{item.media?.name ?? "Media đã bị xoá"}</p>
          </div>
          <Field label="Vùng">
            <SelectBox
              label="Vùng"
              placeholder="Chọn vùng"
              value={item.zoneId}
              options={zones.map((z, i) => ({ value: z.id, label: z.label || `Vùng ${i + 1}` }))}
              onChange={(value) => value !== item.zoneId && onZone(String(value))}
            />
          </Field>
          <Field
            label="Thời lượng (giây)"
            htmlFor="item-duration"
            hint={fixedDuration ? "Video và âm thanh phát theo thời lượng gốc." : undefined}
          >
            <NumberBox
              id="item-duration"
              value={item.displayDuration}
              max={MAX_SECONDS}
              disabled={fixedDuration}
              onCommit={onDuration}
            />
          </Field>
          <Field label="Thứ tự" htmlFor="item-order">
            <NumberBox
              key={order}
              id="item-order"
              value={order}
              max={count}
              disabled={count < 2}
              onCommit={onOrder}
            />
          </Field>
          <Button variant="destructive-outline" onClick={onRemove}>
            <Trash2 />
            Bỏ khỏi vùng
          </Button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
          <MousePointerClick className="size-5" />
          Bấm vào một media trong các vùng để đổi thời lượng, thứ tự hoặc bỏ đi.
        </div>
      )}
    </aside>
  );
}

/** Ô số chỉ lưu khi rời ô hoặc nhấn Enter */
function NumberBox({
  id,
  value,
  max,
  disabled,
  onCommit,
}: {
  id: string;
  value: number;
  max: number;
  disabled: boolean;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));

  const commit = () => {
    const next = Math.round(Number(text));
    if (!next || next < 1 || next > max) setText(String(value));
    else if (next !== value) onCommit(next);
  };

  return (
    <Input
      id={id}
      type="number"
      min={1}
      max={max}
      value={text}
      disabled={disabled}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}
