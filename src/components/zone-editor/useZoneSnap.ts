import type { ZoneDto } from "@/dto/layout.dto";
import { useCallback, useState } from "react";
import type { DragDirection, ResizeDirection, SnapGuide } from "./zone-editor.types";

const SNAP_THRESHOLD = 0.5;
const CANVAS_SIZE = 100;

function generateSnapTargets(zones: ZoneDto[], excludeId: string): number[] {
  const targets: number[] = [0, 50, 100];
  for (const z of zones) {
    if (z.id === excludeId) continue;
    targets.push(z.x, z.x + z.width, z.x + z.width / 2);
    targets.push(z.y, z.y + z.height, z.y + z.height / 2);
  }
  return targets;
}

function snapValue(value: number, targets: number[]): number | null {
  for (const t of targets) {
    if (Math.abs(value - t) <= SNAP_THRESHOLD) return t;
  }
  return null;
}

export function useZoneSnap() {
  const [guides, setGuides] = useState<SnapGuide[]>([]);

  const snapZone = useCallback(
    (
      zone: ZoneDto,
      zones: ZoneDto[],
      direction: DragDirection,
    ): { zone: ZoneDto; guides: SnapGuide[] } => {
      const targets = generateSnapTargets(zones, zone.id);
      const newGuides: SnapGuide[] = [];
      let { x, y, width, height } = zone;

      if (direction === "move" || (direction as ResizeDirection).includes("w")) {
        const sx = snapValue(x, targets);
        if (sx !== null) {
          newGuides.push({ orientation: "v", value: sx });
          x = sx;
        }
      }
      if (direction === "move" || (direction as ResizeDirection).includes("e")) {
        const sxe = snapValue(x + width, targets);
        if (sxe !== null) {
          newGuides.push({ orientation: "v", value: sxe });
          width = sxe - x;
        }
      }
      if (direction === "move" || (direction as ResizeDirection).includes("n")) {
        const sy = snapValue(y, targets);
        if (sy !== null) {
          newGuides.push({ orientation: "h", value: sy });
          y = sy;
        }
      }
      if (direction === "move" || (direction as ResizeDirection).includes("s")) {
        const sye = snapValue(y + height, targets);
        if (sye !== null) {
          newGuides.push({ orientation: "h", value: sye });
          height = sye - y;
        }
      }

      const clamped = {
        x: Math.max(0, Math.min(CANVAS_SIZE - width, x)),
        y: Math.max(0, Math.min(CANVAS_SIZE - height, y)),
        width: Math.max(2, Math.min(CANVAS_SIZE - x, width)),
        height: Math.max(2, Math.min(CANVAS_SIZE - y, height)),
      };

      const result: SnapGuide[] = [];
      for (const g of newGuides) {
        const overlap = result.some(
          (r) => r.orientation === g.orientation && Math.abs(r.value - g.value) < 0.1,
        );
        if (!overlap) result.push(g);
      }
      setGuides(result);

      return {
        zone: { ...zone, ...clamped },
        guides: result,
      };
    },
    [],
  );

  const clearGuides = useCallback(() => {
    setGuides([]);
  }, []);

  return { snapZone, clearGuides, guides };
}
