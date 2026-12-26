import type { OrientationType } from "@/common/enums";
import { Field } from "@/components/common/Field";
import { layoutSize } from "@/components/common/LayoutPreview";
import { SelectBox } from "@/components/common/SelectBox";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import { addZone, splitZone } from "@/components/zone-editor/geometry";
import { useHistory } from "@/components/zone-editor/useHistory";
import ZoneCanvas from "@/components/zone-editor/ZoneCanvas";
import ZoneInspector from "@/components/zone-editor/ZoneInspector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { LayoutDto, ZoneDto } from "@/dto";
import { useCreateLayout, useUpdateLayout } from "@/hooks/layout";
import { useSelectBoxScreenResolution } from "@/hooks/screen-resolution";
import { cn } from "@/lib/utils";
import { Columns2, Magnet, Minus, Plus, Redo2, Undo2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { layoutPaths } from "./paths";

interface Draft {
  name: string;
  /** Ví dụ "1920x1080" */
  size: string;
  zones: ZoneDto[];
}

const DEFAULT_SIZES = ["1920x1080", "1080x1920"];
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;

const parseSize = (size: string) => {
  const [width, height] = size.split("x").map(Number);
  return { width, height };
};

const orientationOf = ({ width, height }: { width: number; height: number }): OrientationType =>
  width === height ? "SQUARE" : width > height ? "LANDSCAPE" : "PORTRAIT";

const toDraft = (layout?: LayoutDto): Draft => {
  if (!layout) {
    return {
      name: "",
      size: DEFAULT_SIZES[0],
      zones: [{ id: "1", label: "Vùng chính", x: 0, y: 0, width: 100, height: 100 }],
    };
  }
  const { width, height } = layoutSize(layout);
  return { name: layout.name, size: `${width}x${height}`, zones: layout.zonesJson };
};

/** Tạo hoặc sửa bố cục: danh sách vùng, khung vẽ và thuộc tính của vùng đang chọn */
export default function LayoutEditor({ layout }: { layout?: LayoutDto }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const history = useHistory(toDraft(layout));
  const { name, size, zones } = history.value;
  const { data: resolutions } = useSelectBoxScreenResolution();
  const { onCreateLayout, isLoading: creating } = useCreateLayout();
  const { onUpdateLayout, isLoading: updating } = useUpdateLayout();

  const [selectedId, setSelectedId] = useState<string | undefined>(zones[0]?.id);
  const [snapping, setSnapping] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showErrors, setShowErrors] = useState(false);

  const saving = creating || updating;
  const screen = parseSize(size);
  const selected = zones.find((z) => z.id === selectedId);
  const dirty = history.canUndo;

  const patch = (change: Partial<Draft>) => history.set({ ...history.value, ...change });
  const changeZone = (zone: ZoneDto) =>
    patch({ zones: zones.map((z) => (z.id === zone.id ? zone : z)) });
  const deleteZone = (id: string) => {
    if (zones.length < 2) return;
    patch({ zones: zones.filter((z) => z.id !== id) });
    setSelectedId(undefined);
  };
  const add = () => {
    const zone = addZone(zones);
    patch({ zones: [...zones, zone] });
    setSelectedId(zone.id);
  };

  const { undo, redo } = history;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement;
      if (typing || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Trình duyệt hỏi lại khi đóng thẻ lúc còn thay đổi chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const leave = () => navigate(layout ? layoutPaths.detail(layout.id) : layoutPaths.list);
  const cancel = () => {
    if (!dirty) return void leave();
    confirm({
      title: "Bỏ các thay đổi chưa lưu?",
      confirmText: "Bỏ thay đổi",
      destructive: true,
      onConfirm: leave,
    });
  };

  const save = async () => {
    setShowErrors(true);
    if (!name.trim()) return;
    const body = {
      name: name.trim(),
      orientation: orientationOf(screen),
      ...screen,
      zonesJson: zones,
    };
    try {
      const { data } = layout
        ? await onUpdateLayout({ ...body, id: layout.id })
        : await onCreateLayout(body);
      void navigate(layoutPaths.detail(data.id), { replace: true });
    } catch {
      // Hook đã báo lỗi, giữ nguyên bản đang vẽ để thử lại
    }
  };

  const sizes =
    resolutions?.map((r) => ({
      value: `${r.width}x${r.height}`,
      label: r.label.includes(String(r.width)) ? r.label : `${r.label}, ${r.width} × ${r.height}`,
    })) ?? [];
  // Kích thước đang dùng có thể không nằm trong danh sách độ phân giải
  [...(sizes.length ? [] : DEFAULT_SIZES), size].forEach((value) => {
    if (!sizes.some((s) => s.value === value)) {
      sizes.push({ value, label: value.replace("x", " × ") });
    }
  });

  return (
    <BaseView
      title={layout ? layout.name : "Tạo bố cục"}
      crumbs={[{ label: "Bố cục màn hình", path: layoutPaths.list }]}
      className="flex flex-col lg:flex-row lg:overflow-hidden"
      actions={
        <>
          {dirty && (
            <span className="text-xs text-muted-foreground max-sm:hidden">Chưa lưu thay đổi</span>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            title="Hoàn tác (Ctrl Z)"
            aria-label="Hoàn tác"
            disabled={!history.canUndo}
            onClick={undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Làm lại (Ctrl Shift Z)"
            aria-label="Làm lại"
            disabled={!history.canRedo}
            onClick={redo}
          >
            <Redo2 />
          </Button>
          <Button variant="outline" disabled={saving} onClick={cancel}>
            Huỷ
          </Button>
          <Button disabled={saving} onClick={() => void save()}>
            {saving && <Spinner />}
            Lưu bố cục
          </Button>
        </>
      }
    >
      <aside className="flex shrink-0 flex-col gap-4 overflow-y-auto border-border p-4 max-lg:border-b lg:w-[250px] lg:border-r">
        <Field
          label="Tên bố cục"
          htmlFor="layout-name"
          required
          error={showErrors && !name.trim() && "Hãy nhập tên bố cục"}
        >
          <Input
            id="layout-name"
            maxLength={100}
            value={name}
            placeholder="Ví dụ: Khung L ngang"
            onChange={(e) => patch({ name: e.target.value })}
          />
        </Field>
        <Field label="Kích thước màn hình">
          <SelectBox
            label="Kích thước màn hình"
            options={sizes}
            value={size}
            onChange={(value) => patch({ size: String(value) })}
          />
        </Field>
        <section>
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-semibold">Vùng, {zones.length}</h2>
            <Button variant="ghost" size="icon-sm" aria-label="Thêm vùng" onClick={add}>
              <Plus />
            </Button>
          </div>
          <ul className="flex flex-col gap-0.5">
            {zones.map((z, i) => (
              <li key={z.id}>
                <button
                  type="button"
                  aria-pressed={z.id === selectedId}
                  onClick={() => setSelectedId(z.id)}
                  className={cn(
                    "flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left",
                    z.id === selectedId
                      ? "bg-brand-soft font-semibold text-brand-ink"
                      : "hover:bg-muted",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{z.label || `Vùng ${i + 1}`}</span>
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">
                    {Math.round(z.width)} × {Math.round(z.height)}%
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col max-lg:min-h-[420px]">
        <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-1.5">
          <Button variant="outline" size="sm" onClick={add}>
            <Plus />
            Thêm vùng
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!selected}
            onClick={() =>
              selected && patch({ zones: splitZone(zones, selected, screen.width / screen.height) })
            }
          >
            <Columns2 />
            Chia đôi
          </Button>
          <Button
            variant={snapping ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={snapping}
            onClick={() => setSnapping((on) => !on)}
          >
            <Magnet />
            Bám cạnh
          </Button>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Thu nhỏ"
              disabled={zoom <= MIN_ZOOM}
              onClick={() => setZoom((z) => z - ZOOM_STEP)}
            >
              <Minus />
            </Button>
            <button
              type="button"
              title="Về vừa khung"
              onClick={() => setZoom(1)}
              className="w-11 text-center text-xs tabular-nums"
            >
              {Math.round(zoom * 100)}%
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Phóng to"
              disabled={zoom >= MAX_ZOOM}
              onClick={() => setZoom((z) => z + ZOOM_STEP)}
            >
              <Plus />
            </Button>
          </div>
        </div>
        <ZoneCanvas
          zones={zones}
          screen={screen}
          zoom={zoom}
          snapping={snapping}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChange={changeZone}
          onDelete={deleteZone}
        />
      </div>

      <aside className="flex shrink-0 flex-col gap-4 overflow-y-auto border-border p-4 max-lg:border-t lg:w-[240px] lg:border-l">
        <h2 className="font-semibold">Vùng đang chọn</h2>
        <ZoneInspector
          zone={selected}
          onChange={changeZone}
          onDelete={selected && zones.length > 1 ? () => deleteZone(selected.id) : undefined}
        />
      </aside>
    </BaseView>
  );
}
