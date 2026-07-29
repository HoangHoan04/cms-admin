import type { OrientationType } from "@/common/enums";
import type { ZoneDto } from "@/dto/layout.dto";
import { useMemo } from "react";
import type { ResizeDirection, SnapGuide } from "./zone-editor.types";
import { ZoneAlignmentGuides } from "./ZoneAlignmentGuides";
import { ZoneBox } from "./ZoneBox";

const DEFAULT_W = 1920;
const DEFAULT_H = 1080;

interface ZoneCanvasProps {
  zones: ZoneDto[];
  orientation: OrientationType;
  screenWidth?: number;
  screenHeight?: number;
  zoom: number;
  showGrid: boolean;
  snapGuides: SnapGuide[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPointerDown: (e: React.PointerEvent, zoneId: string, direction?: ResizeDirection) => void;
  onKeyDown: (e: React.KeyboardEvent, zoneId: string) => void;
  onDeleteZone: (id: string) => void;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

export function ZoneCanvas({
  zones,
  screenWidth,
  screenHeight,
  zoom,
  showGrid,
  snapGuides,
  selectedId,
  onSelect,
  onPointerDown,
  onKeyDown,
  onDeleteZone,
  canvasRef,
}: ZoneCanvasProps) {
  const w = screenWidth ?? DEFAULT_W;
  const h = screenHeight ?? DEFAULT_H;

  const gridBg = useMemo(
    () =>
      showGrid
        ? {
            backgroundImage: "radial-gradient(circle, #1C2029 0.8px, transparent 0.8px)",
            backgroundSize: "20px 20px",
          }
        : {},
    [showGrid],
  );

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-border"
      style={{ backgroundColor: "#0B0D12", ...gridBg }}
    >
      <div
        ref={canvasRef}
        className="relative w-full"
        style={{
          aspectRatio: `${w} / ${h}`,
          transform: `scale(${zoom})`,
          transformOrigin: "center center",
        }}
        data-canvas="true"
      >
        {zones.map((zone, idx) => (
          <ZoneBox
            key={zone.id}
            zone={zone}
            index={idx}
            isSelected={selectedId === zone.id}
            onSelect={onSelect}
            onPointerDown={onPointerDown}
            onKeyDown={onKeyDown}
            onDelete={onDeleteZone}
          />
        ))}

        {snapGuides.length > 0 && (
          <ZoneAlignmentGuides guides={snapGuides} canvasWidth={w} canvasHeight={h} />
        )}
      </div>
    </div>
  );
}
