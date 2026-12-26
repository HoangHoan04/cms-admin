import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ZoneDto } from "@/dto";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  MousePointerClick,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { fitZone } from "./geometry";

const numbers = [
  { key: "x", label: "Trái" },
  { key: "y", label: "Trên" },
  { key: "width", label: "Rộng" },
  { key: "height", label: "Cao" },
] as const;

const aligns = [
  { label: "Sát trái", icon: AlignStartVertical, to: () => ({ x: 0 }) },
  {
    label: "Giữa theo ngang",
    icon: AlignCenterVertical,
    to: (z: ZoneDto) => ({ x: (100 - z.width) / 2 }),
  },
  { label: "Sát phải", icon: AlignEndVertical, to: (z: ZoneDto) => ({ x: 100 - z.width }) },
  { label: "Sát trên", icon: AlignStartHorizontal, to: () => ({ y: 0 }) },
  {
    label: "Giữa theo dọc",
    icon: AlignCenterHorizontal,
    to: (z: ZoneDto) => ({ y: (100 - z.height) / 2 }),
  },
  { label: "Sát dưới", icon: AlignEndHorizontal, to: (z: ZoneDto) => ({ y: 100 - z.height }) },
];

/** Thuộc tính của vùng đang chọn */
export default function ZoneInspector({
  zone,
  onChange,
  onDelete,
}: {
  zone?: ZoneDto;
  onChange: (zone: ZoneDto) => void;
  onDelete?: () => void;
}) {
  if (!zone) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
        <MousePointerClick className="size-5" />
        Bấm vào một vùng để đổi tên, vị trí và kích thước.
      </div>
    );
  }

  return (
    <>
      <Field label="Tên vùng" htmlFor="zone-label">
        <Input
          id="zone-label"
          maxLength={50}
          value={zone.label ?? ""}
          onChange={(e) => onChange({ ...zone, label: e.target.value })}
        />
      </Field>
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
        {numbers.map(({ key, label }) => (
          <Field key={key} label={`${label} (%)`} htmlFor={`zone-${key}`}>
            <PercentInput
              key={zone[key]}
              id={`zone-${key}`}
              value={zone[key]}
              onCommit={(value) => onChange(fitZone({ ...zone, [key]: value }))}
            />
          </Field>
        ))}
      </div>
      <Field label="Căn trong màn hình">
        <div className="flex justify-between">
          {aligns.map(({ label, icon: Icon, to }) => (
            <Button
              key={label}
              variant="ghost"
              size="icon-sm"
              title={label}
              aria-label={label}
              onClick={() => onChange(fitZone({ ...zone, ...to(zone) }))}
            >
              <Icon />
            </Button>
          ))}
        </div>
      </Field>
      <Button variant="destructive-outline" disabled={!onDelete} onClick={onDelete}>
        <Trash2 />
        Xoá vùng
      </Button>
    </>
  );
}

/** Ô số chỉ áp dụng khi rời ô hoặc nhấn Enter, để không giật khi đang gõ */
function PercentInput({
  id,
  value,
  onCommit,
}: {
  id: string;
  value: number;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const commit = () => {
    const next = Number(text);
    if (!text.trim() || Number.isNaN(next)) setText(String(value));
    else if (next !== value) onCommit(next);
  };
  return (
    <Input
      id={id}
      type="number"
      min={0}
      max={100}
      step={1}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}
