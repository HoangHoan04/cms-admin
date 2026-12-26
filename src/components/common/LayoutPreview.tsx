import { enumData, type OrientationType } from "@/common/enums";
import type { ZoneDto } from "@/dto";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface LayoutShape {
  name?: string;
  orientation?: OrientationType;
  width?: number;
  height?: number;
  zonesJson?: ZoneDto[];
}

/**
 * Kích thước màn hình của bố cục, tính bằng px.
 * Bố cục dọc tạo trước đây bị lưu nhầm kích thước ngang nên được đảo lại theo hướng.
 */
export const layoutSize = (layout?: LayoutShape | null) => {
  const { width: w = 0, height: h = 0, orientation } = layout ?? {};
  const [long, short] = w && h ? [Math.max(w, h), Math.min(w, h)] : [1920, 1080];
  if (orientation === enumData.ORIENTATIONS.PORTRAIT.code) return { width: short, height: long };
  return w && h ? { width: w, height: h } : { width: long, height: short };
};

export const layoutRatio = (layout?: LayoutShape | null) => {
  const { width, height } = layoutSize(layout);
  return width / height;
};

/** Ví dụ "1920 × 1080, 3 vùng" */
export const layoutSizeText = (layout: LayoutShape) => {
  const { width, height } = layoutSize(layout);
  return `${width} × ${height}, ${layout.zonesJson?.length ?? 0} vùng`;
};

const area = (z: ZoneDto) => z.width * z.height;

/** Hình thu nhỏ của các vùng, vùng lớn nhất được tô đậm hơn */
export function LayoutMini({
  layout,
  height = 16,
  labels,
  className,
}: {
  layout?: LayoutShape | null;
  height?: number;
  /** Ghi tên từng vùng lên hình, dùng khi hình đủ lớn */
  labels?: boolean;
  className?: string;
}) {
  const zones = layout?.zonesJson ?? [];
  const main = [...zones].sort((a, b) => area(b) - area(a))[0];
  const w = 100 * layoutRatio(layout);
  // Khoảng hở giữa các vùng luôn khoảng 1px dù hình to hay nhỏ
  const gap = 100 / height;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} 100`}
      style={{ height, width: (height * w) / 100 }}
      className={cn("shrink-0", className)}
    >
      {zones.map((z, i) => (
        <g key={z.id || i}>
          <rect
            x={(z.x / 100) * w + gap / 2}
            y={z.y + gap / 2}
            width={Math.max((z.width / 100) * w - gap, 1)}
            height={Math.max(z.height - gap, 1)}
            rx={gap}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            className={
              z === main ? "fill-brand-soft stroke-primary" : "fill-muted stroke-line-strong"
            }
          />
          {labels && (
            <text
              x={((z.x + z.width / 2) / 100) * w}
              y={z.y + z.height / 2}
              dominantBaseline="central"
              textAnchor="middle"
              fontSize={(100 / height) * 12}
              className={cn("font-medium", z === main ? "fill-brand-ink" : "fill-ink-2")}
            >
              {z.label || `Vùng ${i + 1}`}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/** Tên bố cục kèm hình thu nhỏ, dùng trong ô của bảng */
export function LayoutCell({ layout }: { layout?: LayoutShape | null }) {
  if (!layout) return <span className="text-muted-foreground">Không còn bố cục</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <LayoutMini layout={layout} height={16} />
      <span className="truncate">{layout.name}</span>
    </span>
  );
}

/** Màn hình ghép từ media của từng vùng */
export function ScreenPreview({
  layout,
  mediaOf,
  activeZoneId,
  onZoneClick,
  className,
}: {
  layout?: LayoutShape | null;
  mediaOf: (zoneId: string) => ReactNode;
  activeZoneId?: string;
  onZoneClick?: (zoneId: string) => void;
  className?: string;
}) {
  return (
    <div
      style={{ aspectRatio: layoutRatio(layout) }}
      className={cn("relative overflow-hidden rounded-md bg-[#0b0d11]", className)}
    >
      {layout?.zonesJson?.map((z, i) => {
        const active = z.id === activeZoneId;
        const content = (
          <>
            {mediaOf(z.id)}
            {active && (
              <span className="absolute top-0 left-0 z-10 max-w-full truncate bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                {z.label || `Vùng ${i + 1}`}
              </span>
            )}
          </>
        );
        const style = {
          left: `${z.x}%`,
          top: `${z.y}%`,
          width: `${z.width}%`,
          height: `${z.height}%`,
        };
        const frame = cn(
          "absolute overflow-hidden",
          active && "outline-2 -outline-offset-2 outline-primary",
        );
        return onZoneClick ? (
          <button
            key={z.id}
            type="button"
            aria-label={`Chọn ${z.label || `vùng ${i + 1}`}`}
            aria-pressed={active}
            style={style}
            onClick={() => onZoneClick(z.id)}
            className={frame}
          >
            {content}
          </button>
        ) : (
          <div key={z.id} style={style} className={frame}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
