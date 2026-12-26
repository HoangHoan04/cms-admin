import type { ZoneDto } from "@/dto";
import { cn } from "@/lib/utils";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { type DragMode, dragZone, fitZone, type Guides, type Handle } from "./geometry";

const HANDLES: Record<Handle, string> = {
  nw: "top-0 left-0 cursor-nwse-resize",
  n: "top-0 left-1/2 cursor-ns-resize",
  ne: "top-0 left-full cursor-nesw-resize",
  w: "top-1/2 left-0 cursor-ew-resize",
  e: "top-1/2 left-full cursor-ew-resize",
  sw: "top-full left-0 cursor-nesw-resize",
  s: "top-full left-1/2 cursor-ns-resize",
  se: "top-full left-full cursor-nwse-resize",
};

const RULER_STEPS = [0, 25, 50, 75, 100];

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface Drag {
  mode: DragMode;
  zone: ZoneDto;
  startX: number;
  startY: number;
}

export default function ZoneCanvas({
  zones,
  screen,
  zoom,
  snapping,
  selectedId,
  onSelect,
  onChange,
  onDelete,
}: {
  zones: ZoneDto[];
  /** Kích thước thật của màn hình, tính bằng px */
  screen: { width: number; height: number };
  zoom: number;
  snapping: boolean;
  selectedId?: string;
  onSelect: (id?: string) => void;
  onChange: (zone: ZoneDto) => void;
  onDelete: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  // Vùng đang kéo được vẽ tạm, thả chuột mới ghi vào lịch sử
  const [draft, setDraft] = useState<ZoneDto | null>(null);
  const [guides, setGuides] = useState<Guides>({});

  const start = (e: PointerEvent<HTMLElement>, zone: ZoneDto, mode: DragMode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelect(zone.id);
    setDrag({ mode, zone, startX: e.clientX, startY: e.clientY });
  };

  const move = (e: PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const result = dragZone(
      drag.zone,
      zones.filter((z) => z.id !== drag.zone.id),
      drag.mode,
      ((e.clientX - drag.startX) / rect.width) * 100,
      ((e.clientY - drag.startY) / rect.height) * 100,
      snapping,
    );
    setDraft(result.zone);
    setGuides(result.guides);
  };

  const end = () => {
    if (draft) onChange(draft);
    setDrag(null);
    setDraft(null);
    setGuides({});
  };

  const onKeyDown = (e: KeyboardEvent, zone: ZoneDto) => {
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onDelete(zone.id);
      return;
    }
    const arrow = ARROWS[e.key];
    if (!arrow) return;
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    onChange(fitZone({ ...zone, x: zone.x + arrow[0] * step, y: zone.y + arrow[1] * step }));
  };

  return (
    <div className="min-h-0 flex-1 overflow-auto bg-surface-2" onPointerDown={() => onSelect()}>
      <div
        className="grid min-h-full min-w-full place-items-center p-10"
        style={{ width: `${zoom * 100}%` }}
      >
        <div
          className="w-full"
          style={{
            maxWidth: `calc((100dvh - 290px) * ${(screen.width / screen.height) * zoom})`,
          }}
        >
          <div className="relative mb-1.5 h-4 text-xs text-muted-foreground tabular-nums">
            {RULER_STEPS.map((p) => (
              <span
                key={p}
                style={{ left: `${p}%`, transform: `translateX(-${p}%)` }}
                className="absolute"
              >
                {Math.round((screen.width * p) / 100)}
              </span>
            ))}
          </div>
          <div
            ref={canvasRef}
            style={{ aspectRatio: screen.width / screen.height }}
            className="relative w-full bg-background ring-1 ring-line-strong"
          >
            {zones.map((saved, i) => {
              const zone = draft?.id === saved.id ? draft : saved;
              const selected = zone.id === selectedId;
              const name = zone.label || `Vùng ${i + 1}`;
              return (
                <div
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  aria-label={name}
                  aria-pressed={selected}
                  style={{
                    left: `${zone.x}%`,
                    top: `${zone.y}%`,
                    width: `${zone.width}%`,
                    height: `${zone.height}%`,
                  }}
                  onFocus={() => onSelect(zone.id)}
                  onKeyDown={(e) => onKeyDown(e, zone)}
                  onPointerDown={(e) => start(e, zone, "move")}
                  onPointerMove={move}
                  onPointerUp={end}
                  onPointerCancel={end}
                  className={cn(
                    "absolute flex cursor-move touch-none flex-col items-center justify-center text-center outline-none select-none",
                    selected
                      ? "z-10 bg-brand-soft/85 text-brand-ink ring-2 ring-primary"
                      : "bg-surface-2 ring-1 ring-line-strong hover:bg-muted",
                  )}
                >
                  <span className="max-w-full truncate px-1 font-semibold">{name}</span>
                  <span className="max-w-full truncate px-1 text-xs opacity-80 tabular-nums">
                    {Math.round((zone.width / 100) * screen.width)} ×{" "}
                    {Math.round((zone.height / 100) * screen.height)}
                  </span>
                  {selected &&
                    (Object.keys(HANDLES) as Handle[]).map((h) => (
                      <span
                        key={h}
                        onPointerDown={(e) => start(e, zone, h)}
                        className={cn(
                          "absolute size-2.5 -translate-x-1/2 -translate-y-1/2 touch-none rounded-[2px] border-2 border-primary bg-background",
                          HANDLES[h],
                        )}
                      />
                    ))}
                </div>
              );
            })}
            {guides.x !== undefined && (
              <span
                style={{ left: `${guides.x}%` }}
                className="pointer-events-none absolute inset-y-0 z-20 w-px bg-dot-bad"
              />
            )}
            {guides.y !== undefined && (
              <span
                style={{ top: `${guides.y}%` }}
                className="pointer-events-none absolute inset-x-0 z-20 h-px bg-dot-bad"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
