import type { SnapGuide } from "./zone-editor.types";

interface ZoneAlignmentGuidesProps {
  guides: SnapGuide[];
  canvasWidth: number;
  canvasHeight: number;
}

export function ZoneAlignmentGuides({
  guides,
  canvasWidth,
  canvasHeight,
}: ZoneAlignmentGuidesProps) {
  if (guides.length === 0) return null;

  return (
    <svg
      className="absolute inset-0 pointer-events-none z-50"
      width={canvasWidth}
      height={canvasHeight}
      style={{ overflow: "visible" }}
    >
      {guides.map((g, i) =>
        g.orientation === "v" ? (
          <line
            key={i}
            x1={(g.value / 100) * canvasWidth}
            y1={0}
            x2={(g.value / 100) * canvasWidth}
            y2={canvasHeight}
            stroke="#6C5CE7"
            strokeWidth={1}
            strokeDasharray="4 2"
          />
        ) : (
          <line
            key={i}
            x1={0}
            y1={(g.value / 100) * canvasHeight}
            x2={canvasWidth}
            y2={(g.value / 100) * canvasHeight}
            stroke="#6C5CE7"
            strokeWidth={1}
            strokeDasharray="4 2"
          />
        ),
      )}
    </svg>
  );
}
