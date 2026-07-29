import { ZONE_COLORS } from "@/components/common/ZonePreviewSVG";
import { Badge } from "@/components/ui/badge";
import type { ZoneDto } from "@/dto/layout.dto";
import { useMemo } from "react";
import type { ResizeDirection } from "./zone-editor.types";

interface ZoneBoxProps {
  zone: ZoneDto;
  index: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onPointerDown: (e: React.PointerEvent, zoneId: string, direction?: ResizeDirection) => void;
  onKeyDown: (e: React.KeyboardEvent, zoneId: string) => void;
  onDelete: (id: string) => void;
}

const RESIZE_HANDLES: { dir: ResizeDirection; cn: string }[] = [
  {
    dir: "nw",
    cn: "top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nw-resize",
  },
  {
    dir: "n",
    cn: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-n-resize",
  },
  {
    dir: "ne",
    cn: "top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-ne-resize",
  },
  {
    dir: "w",
    cn: "top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 cursor-w-resize",
  },
  {
    dir: "e",
    cn: "top-1/2 right-0 translate-x-1/2 -translate-y-1/2 cursor-e-resize",
  },
  {
    dir: "sw",
    cn: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-sw-resize",
  },
  {
    dir: "s",
    cn: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-s-resize",
  },
  {
    dir: "se",
    cn: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-se-resize",
  },
];

export function ZoneBox({
  zone,
  index,
  isSelected,
  onSelect,
  onPointerDown,
  onKeyDown,
  onDelete,
}: ZoneBoxProps) {
  const color = ZONE_COLORS[index % ZONE_COLORS.length];

  const handlePointerDown = useMemo(
    () => (e: React.PointerEvent) => {
      onSelect(zone.id);
      onPointerDown(e, zone.id);
    },
    [zone.id, onSelect, onPointerDown],
  );

  return (
    <div
      className={`absolute rounded-md border-2 transition-all duration-150 ease-out
        ${isSelected ? "z-20 shadow-lg" : "z-10 hover:shadow-md"}
        motion-reduce:transition-none`}
      style={{
        left: `${zone.x}%`,
        top: `${zone.y}%`,
        width: `${zone.width}%`,
        height: `${zone.height}%`,
        borderColor: isSelected ? "var(--accent-secondary, #00D9C0)" : color,
        backgroundColor: `${color}15`,
        outline: isSelected ? "2px solid var(--accent-secondary, #00D9C0)" : "none",
        outlineOffset: 1,
      }}
      tabIndex={0}
      role="button"
      aria-label={zone.label || `Zone ${index + 1}`}
      onPointerDown={handlePointerDown}
      onKeyDown={(e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.stopPropagation();
          onDelete(zone.id);
          return;
        }
        onKeyDown(e, zone.id);
      }}
    >
      <Badge
        variant="secondary"
        className="absolute -top-2 -left-2 z-30 pointer-events-none text-[10px] leading-none px-1 py-0"
        style={{ backgroundColor: color, color: "#fff" }}
      >
        {zone.label || `Zone ${index + 1}`}
      </Badge>

      {isSelected && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <span className="font-mono text-[10px] bg-background/90 text-foreground px-1.5 py-0.5 rounded border border-border whitespace-nowrap">
            {zone.x.toFixed(1)}% {zone.y.toFixed(1)}% · {zone.width.toFixed(1)}% ×{" "}
            {zone.height.toFixed(1)}%
          </span>
        </div>
      )}

      {isSelected &&
        RESIZE_HANDLES.map(({ dir, cn }) => (
          <div
            key={dir}
            className={`absolute z-30 w-3 h-3 rounded-full border-2 border-background
            bg-accent-secondary bg-[#00D9C0] ${cn}`}
            style={{ touchAction: "none" }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onPointerDown(e, zone.id, dir);
            }}
          />
        ))}
    </div>
  );
}
