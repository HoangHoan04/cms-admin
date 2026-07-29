import { enumData, type OrientationType } from "@/common/enums";
import type { ZoneDto } from "@/dto/layout.dto";

interface ZonePreviewSVGProps {
  zones: ZoneDto[];
  orientation?: OrientationType;
  screenWidth?: number;
  screenHeight?: number;
  className?: string;
}

export const ZONE_COLORS = [
  "hsl(220,70%,85%)",
  "hsl(150,60%,85%)",
  "hsl(30,80%,85%)",
  "hsl(300,60%,85%)",
  "hsl(50,80%,85%)",
  "hsl(180,60%,85%)",
];

const DEFAULT_W = 1920;
const DEFAULT_H = 1080;

export function ZonePreviewSVG({
  zones,
  orientation = "LANDSCAPE",
  screenWidth,
  screenHeight,
  className = "",
}: ZonePreviewSVGProps) {
  const w = screenWidth ?? (orientation === enumData.ORIENTATIONS.PORTRAIT.code ? 108 : DEFAULT_W);
  const h = screenHeight ?? (orientation === enumData.ORIENTATIONS.PORTRAIT.code ? DEFAULT_H : 108);
  const viewW = w > 1000 ? Math.round(w / 10) : w;
  const viewH = h > 1000 ? Math.round(h / 10) : h;
  const viewBox = `0 0 ${viewW} ${viewH}`;

  return (
    <svg
      viewBox={viewBox}
      className={`w-full h-full rounded-md border border-border bg-muted ${className}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {(zones || []).map((zone, idx) => {
        const x = (zone.x / 100) * viewW;
        const y = (zone.y / 100) * viewH;
        const zoneW = (zone.width / 100) * viewW;
        const zoneH = (zone.height / 100) * viewH;
        const color = ZONE_COLORS[idx % ZONE_COLORS.length];
        return (
          <g key={zone.id || idx}>
            <rect
              x={x}
              y={y}
              width={zoneW}
              height={zoneH}
              fill={color}
              stroke="hsl(var(--foreground))"
              strokeOpacity={0.2}
              strokeWidth={0.5}
              rx={2}
            />
            {zoneW > 16 && zoneH > 10 && (
              <text
                x={x + zoneW / 2}
                y={y + zoneH / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={Math.min(zoneW / 6, zoneH / 3, 8)}
                fill="hsl(var(--foreground))"
                fillOpacity={0.7}
              >
                {zone.label || zone.id.slice(0, 4)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ZonePreviewLegend({ zones }: { zones: ZoneDto[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {(zones || []).map((zone, idx) => {
        const color = ZONE_COLORS[idx % ZONE_COLORS.length];
        return (
          <div key={zone.id || idx} className="flex items-center gap-1 text-xs">
            <span
              className="inline-block w-3 h-3 rounded-sm border"
              style={{ backgroundColor: color, borderColor: `${color}80` }}
            />
            <span className="text-muted-foreground">{zone.label || zone.id}</span>
          </div>
        );
      })}
    </div>
  );
}
