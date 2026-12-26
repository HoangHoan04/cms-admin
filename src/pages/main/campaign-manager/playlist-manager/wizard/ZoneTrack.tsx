import { MediaThumb } from "@/components/media/MediaThumb";
import { secondsOf } from "@/components/playlist/playback";
import type { PlaylistItemDto } from "@/dto";
import { cn } from "@/lib/utils";
import { useState } from "react";

/** Hàng media của một vùng, bề ngang mỗi khối theo thời lượng phát */
export default function ZoneTrack({
  name,
  items,
  longest,
  active,
  outside,
  selectedId,
  onActivate,
  onSelect,
  onMove,
}: {
  name: string;
  items: PlaylistItemDto[];
  /** Số giây ứng với toàn bộ bề ngang */
  longest: number;
  active: boolean;
  /** Media không còn thuộc vùng nào */
  outside: boolean;
  selectedId?: string;
  onActivate: () => void;
  onSelect: (item: PlaylistItemDto) => void;
  onMove: (item: PlaylistItemDto, to: number) => void;
}) {
  const [dragged, setDragged] = useState<PlaylistItemDto | null>(null);
  const [over, setOver] = useState<string>();

  const drop = (to: number) => {
    if (dragged && items.indexOf(dragged) !== to) onMove(dragged, to);
    setDragged(null);
    setOver(undefined);
  };

  return (
    <div className={cn("flex items-center gap-3 px-5 py-2", active && "bg-brand-soft")}>
      <button
        type="button"
        disabled={outside}
        aria-pressed={active}
        onClick={onActivate}
        className="w-24 shrink-0 text-left"
      >
        <span className={cn("block truncate font-semibold", outside && "text-warn")}>{name}</span>
        <span className="block text-xs text-muted-foreground">{items.length} media</span>
      </button>
      <div className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto p-0.5">
        {!items.length && (
          <button
            type="button"
            onClick={onActivate}
            className="h-12 w-full rounded-md border border-dashed border-line-strong text-xs text-muted-foreground"
          >
            {active
              ? "Bấm một media ở thư viện để thêm vào vùng này"
              : "Chọn vùng này để thêm media"}
          </button>
        )}
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            draggable={!outside}
            aria-pressed={item.id === selectedId}
            style={{ width: `${(secondsOf(item) / (longest || 1)) * 100}%` }}
            onClick={() => onSelect(item)}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              setDragged(item);
            }}
            onDragEnd={() => {
              setDragged(null);
              setOver(undefined);
            }}
            onDragOver={(e) => {
              if (!dragged) return;
              e.preventDefault();
              setOver(item.id);
            }}
            onDrop={(e) => {
              e.preventDefault();
              drop(index);
            }}
            className={cn(
              "relative h-12 min-w-14 shrink-0 cursor-grab overflow-hidden rounded-[5px]",
              item.id === selectedId && "ring-2 ring-primary",
              dragged?.id === item.id && "opacity-40",
              over === item.id && dragged?.id !== item.id && "ring-2 ring-line-strong",
            )}
          >
            <MediaThumb media={item.media} width={320} className="pointer-events-none size-full" />
            <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1.5 py-px text-left text-xs text-white">
              {item.media?.name ?? "Media đã xoá"}, {secondsOf(item)} giây
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
