import type { ZoneDto } from "@/dto/layout.dto";
import { useCallback, useEffect, useRef, useState } from "react";
import { useZoneDrag, type SnapInterceptor } from "./useZoneDrag";
import { useZoneSnap } from "./useZoneSnap";
import type { ZoneEditorProps } from "./zone-editor.types";
import { ZoneCanvas } from "./ZoneCanvas";
import { ZoneListPanel } from "./ZoneListPanel";
import { ZoneToolbar } from "./ZoneToolbar";

export function ZoneEditor({
  value,
  onChange,
  orientation = "LANDSCAPE",
  screenWidth = 1920,
  screenHeight = 1080,
}: ZoneEditorProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [zoom, setZoom] = useState(1);

  const { snapZone, clearGuides, guides } = useZoneSnap();

  const { setSnapInterceptor, onPointerDown, onPointerMove, onPointerUp, handleKeyDown } =
    useZoneDrag(value, onChange, canvasRef);

  useEffect(() => {
    const interceptor: SnapInterceptor = (zone, allZones, direction) => {
      if (!snapEnabled) {
        clearGuides();
        return { zone };
      }
      const result = snapZone(zone, allZones, direction);
      return { zone: result.zone };
    };
    setSnapInterceptor(interceptor);
  }, [snapEnabled, snapZone, clearGuides, setSnapInterceptor]);

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).dataset?.canvas === "true") {
        setSelectedId(null);
        clearGuides();
      }
    },
    [clearGuides],
  );

  const handleAddZone = useCallback(() => {
    const maxId = value.reduce((m, z) => Math.max(m, Number(z.id)), 0);
    const newZone: ZoneDto = {
      id: String(maxId + 1),
      label: `Zone ${maxId + 1}`,
      x: 10 + value.length * 5,
      y: 10 + value.length * 5,
      width: 30,
      height: 25,
    };
    onChange([...value, newZone]);
    setSelectedId(newZone.id);
  }, [value, onChange]);

  const handleDeleteZone = useCallback(
    (id: string) => {
      onChange(value.filter((z) => z.id !== id));
      if (selectedId === id) setSelectedId(null);
    },
    [value, onChange, selectedId],
  );

  const handleCanvasKeyDown = useCallback(
    (e: React.KeyboardEvent, zoneId: string) => {
      handleKeyDown(e, zoneId);
    },
    [handleKeyDown],
  );

  return (
    <div className="space-y-4">
      <ZoneToolbar
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        snapEnabled={snapEnabled}
        onToggleSnap={() => setSnapEnabled((v) => !v)}
        zoom={zoom}
        onZoomIn={() => setZoom((v) => Math.min(2, v + 0.1))}
        onZoomOut={() => setZoom((v) => Math.max(0.3, v - 0.1))}
        onResetZoom={() => setZoom(1)}
        onAddZone={handleAddZone}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <div
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ touchAction: "none" }}
          >
            <ZoneCanvas
              zones={value}
              orientation={orientation}
              screenWidth={screenWidth}
              screenHeight={screenHeight}
              zoom={zoom}
              showGrid={showGrid}
              snapGuides={guides}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onPointerDown={onPointerDown}
              onKeyDown={handleCanvasKeyDown}
              onDeleteZone={handleDeleteZone}
              canvasRef={canvasRef}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <ZoneListPanel
            zones={value}
            onChange={onChange}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
      </div>
    </div>
  );
}
