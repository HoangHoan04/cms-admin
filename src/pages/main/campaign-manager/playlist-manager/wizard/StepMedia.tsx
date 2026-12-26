import type { MediaFileType } from "@/common/enums";
import { DURATION_AUTO_TYPES } from "@/common/enums";
import { layoutRatio } from "@/components/common/LayoutPreview";
import PlaybackBar from "@/components/playlist/PlaybackBar";
import PlaylistScreen from "@/components/playlist/PlaylistScreen";
import { itemsOfZone, loopSeconds, totalSeconds } from "@/components/playlist/playback";
import { usePlayback } from "@/components/playlist/usePlayback";
import { Spinner } from "@/components/ui/spinner";
import type { MediaSelectDto, PlaylistDto, PlaylistItemDto } from "@/dto";
import {
  useAddPlaylistItem,
  useRemovePlaylistItem,
  useReorderPlaylistItems,
  useUpdatePlaylistItem,
} from "@/hooks/playlist";
import { useState } from "react";
import ItemInspector from "./ItemInspector";
import MediaLibrary from "./MediaLibrary";
import ZoneTrack from "./ZoneTrack";

const DEFAULT_SECONDS = 10;
const OUTSIDE = "outside";

const nextOrder = (items: PlaylistItemDto[]) => Math.max(0, ...items.map((i) => i.sortOrder)) + 1;

export default function StepMedia({
  playlist,
  items,
  loading,
}: {
  playlist: PlaylistDto;
  items: PlaylistItemDto[];
  loading: boolean;
}) {
  const zones = playlist.layout?.zonesJson ?? [];
  const { onAddItem, isLoading: adding } = useAddPlaylistItem({ silent: true });
  const { onUpdateItem } = useUpdatePlaylistItem({ silent: true });
  const { onRemoveItem } = useRemovePlaylistItem({ silent: true });
  const { onReorder } = useReorderPlaylistItems({ silent: true });

  // Bắt đầu từ vùng lớn nhất vì đó là vùng chính của màn hình
  const [zoneId, setZoneId] = useState(
    () => [...zones].sort((a, b) => b.width * b.height - a.width * a.height)[0]?.id ?? "",
  );
  const [selectedId, setSelectedId] = useState<string>();
  const selected = items.find((i) => i.id === selectedId);

  const duration = loopSeconds(items, zones);
  const playback = usePlayback(duration);

  // Media còn lại từ bố cục cũ, không thuộc vùng nào của bố cục hiện tại
  const outside = items.filter((i) => !zones.some((z) => z.id === i.zoneId));

  const select = (item: PlaylistItemDto) => {
    setSelectedId(item.id);
    if (zones.some((z) => z.id === item.zoneId)) {
      setZoneId(item.zoneId);
      const zoneItems = itemsOfZone(items, item.zoneId);
      playback.seek(totalSeconds(zoneItems.slice(0, zoneItems.indexOf(item))));
    }
  };

  const add = async (media: MediaSelectDto) => {
    try {
      const { data } = await onAddItem({
        playlistId: playlist.id,
        mediaId: media.id,
        zoneId,
        sortOrder: nextOrder(itemsOfZone(items, zoneId)),
        displayDuration: media.duration || DEFAULT_SECONDS,
      });
      setSelectedId(data.id);
    } catch {
      // Hook đã báo lỗi
    }
  };

  const move = (zoneItems: PlaylistItemDto[], item: PlaylistItemDto, to: number) => {
    const rest = zoneItems.filter((i) => i.id !== item.id);
    rest.splice(to, 0, item);
    onReorder({
      playlistId: playlist.id,
      items: rest.map((i, index) => ({ id: i.id, sortOrder: index + 1 })),
    }).catch(() => undefined);
  };

  const update = (item: PlaylistItemDto, change: { zoneId?: string; displayDuration?: number }) => {
    const sortOrder = change.zoneId ? nextOrder(itemsOfZone(items, change.zoneId)) : undefined;
    onUpdateItem({ id: item.id, ...change, sortOrder })
      .then(() => change.zoneId && setZoneId(change.zoneId))
      .catch(() => undefined);
  };

  if (loading) {
    return <Spinner className="m-auto size-5 text-muted-foreground" />;
  }

  const tracks = zones.map((z, i) => ({
    id: z.id,
    name: z.label || `Vùng ${i + 1}`,
    items: itemsOfZone(items, z.id),
  }));
  if (outside.length) tracks.push({ id: OUTSIDE, name: "Ngoài bố cục", items: outside });
  const siblings = selected ? itemsOfZone(items, selected.zoneId) : [];

  return (
    <div className="flex min-h-0 flex-1 max-lg:flex-col max-lg:overflow-y-auto">
      <MediaLibrary adding={adding} onPick={(media) => void add(media)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="grid min-h-[220px] flex-1 place-items-center overflow-hidden bg-surface-2 p-6">
          <div
            className="w-full"
            style={{ maxWidth: `calc((100dvh - 520px) * ${layoutRatio(playlist.layout)})` }}
          >
            <PlaylistScreen
              layout={playlist.layout}
              items={items}
              time={playback.time}
              playing={playback.playing}
              activeZoneId={zoneId}
              onZoneClick={setZoneId}
            />
          </div>
        </div>

        <div className="border-t border-border px-5 py-1.5">
          <PlaybackBar playback={playback} duration={duration}>
            <span className="text-xs text-muted-foreground max-xl:hidden">
              Kéo để đổi thứ tự. Mỗi vùng tự lặp lại.
            </span>
          </PlaybackBar>
        </div>
        <div className="max-h-[232px] shrink-0 overflow-y-auto pb-2">
          {tracks.map((track) => (
            <ZoneTrack
              key={track.id}
              name={track.name}
              items={track.items}
              longest={Math.max(duration, totalSeconds(track.items))}
              active={track.id === zoneId}
              outside={track.id === OUTSIDE}
              selectedId={selectedId}
              onActivate={() => setZoneId(track.id)}
              onSelect={select}
              onMove={(item, to) => move(track.items, item, to)}
            />
          ))}
        </div>
      </div>

      <ItemInspector
        key={selected?.id}
        item={selected}
        zones={zones}
        order={siblings.findIndex((i) => i.id === selectedId) + 1}
        count={siblings.length}
        fixedDuration={DURATION_AUTO_TYPES.includes(selected?.media?.fileType as MediaFileType)}
        onZone={(next) => selected && update(selected, { zoneId: next })}
        onDuration={(seconds) => selected && update(selected, { displayDuration: seconds })}
        onOrder={(order) => selected && move(siblings, selected, order - 1)}
        onRemove={() => selected && void onRemoveItem(selected.id).catch(() => undefined)}
      />
    </div>
  );
}
