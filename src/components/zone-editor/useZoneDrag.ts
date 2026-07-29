import type { ZoneDto } from "@/dto/layout.dto";
import { useCallback, useRef } from "react";
import type { DragDirection, DragState, ResizeDirection } from "./zone-editor.types";

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function resolveRect(
  zone: ZoneDto,
  dx: number,
  dy: number,
  direction: DragDirection,
  canvasW: number,
  canvasH: number,
): ZoneDto {
  let { x, y, width, height } = zone;
  const dPxX = (dx / canvasW) * 100;
  const dPxY = (dy / canvasH) * 100;
  const minSize = 2;

  if (direction === "move") {
    return { ...zone, x: x + dPxX, y: y + dPxY };
  }

  if (direction.includes("w")) {
    const newW = width - dPxX;
    if (newW >= minSize) {
      x += dPxX;
      width = newW;
    } else {
      x = x + width - minSize;
      width = minSize;
    }
  }
  if (direction.includes("e")) {
    width = Math.max(minSize, width + dPxX);
  }
  if (direction.includes("n")) {
    const newH = height - dPxY;
    if (newH >= minSize) {
      y += dPxY;
      height = newH;
    } else {
      y = y + height - minSize;
      height = minSize;
    }
  }
  if (direction.includes("s")) {
    height = Math.max(minSize, height + dPxY);
  }

  return { ...zone, x, y, width, height };
}

export type SnapInterceptor = (
  zone: ZoneDto,
  allZones: ZoneDto[],
  direction: DragDirection,
) => { zone: ZoneDto };

export function useZoneDrag(
  zones: ZoneDto[],
  onChange: (zones: ZoneDto[]) => void,
  canvasRef: React.RefObject<HTMLDivElement | null>,
) {
  const dragRef = useRef<DragState>({
    type: null,
    zoneId: "",
    startX: 0,
    startY: 0,
    initialZone: { id: "", label: "", x: 0, y: 0, width: 0, height: 0 },
  });

  const snapRef = useRef<SnapInterceptor | null>(null);
  const setSnapInterceptor = useCallback((fn: SnapInterceptor | null) => {
    snapRef.current = fn;
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent, zoneId: string, direction?: ResizeDirection) => {
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);

      const zone = zones.find((z) => z.id === zoneId);
      if (!zone) return;

      dragRef.current = {
        type: direction ? "resize" : "move",
        zoneId,
        startX: e.clientX,
        startY: e.clientY,
        initialZone: { ...zone },
        direction,
      };
    },
    [zones],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.type) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      const dir: DragDirection = drag.direction || "move";
      let updated = resolveRect(drag.initialZone, dx, dy, dir, rect.width, rect.height);

      if (snapRef.current) {
        const snapped = snapRef.current(updated, zones, dir);
        updated = snapped.zone;
      }

      updated = {
        ...updated,
        x: clamp(updated.x, 0, 100 - updated.width),
        y: clamp(updated.y, 0, 100 - updated.height),
        width: clamp(updated.width, 2, 100),
        height: clamp(updated.height, 2, 100),
      };

      onChange(zones.map((z) => (z.id === drag.zoneId ? updated : z)));
    },
    [zones, onChange, canvasRef],
  );

  const onPointerUp = useCallback(() => {
    dragRef.current.type = null;
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, zoneId: string) => {
      const step = e.shiftKey ? 2 : 0.5;
      const zone = zones.find((z) => z.id === zoneId);
      if (!zone) return;

      let { x, y } = zone;
      switch (e.key) {
        case "ArrowUp":
          y -= step;
          break;
        case "ArrowDown":
          y += step;
          break;
        case "ArrowLeft":
          x -= step;
          break;
        case "ArrowRight":
          x += step;
          break;
        default:
          return;
      }
      e.preventDefault();
      x = clamp(x, 0, 100 - zone.width);
      y = clamp(y, 0, 100 - zone.height);
      onChange(zones.map((z) => (z.id === zoneId ? { ...z, x, y } : z)));
    },
    [zones, onChange],
  );

  return {
    dragRef,
    setSnapInterceptor,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    handleKeyDown,
  };
}
