import { formatClock, formatDateTime } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { InfoList } from "@/components/common/InfoList";
import { LayoutCell, layoutRatio } from "@/components/common/LayoutPreview";
import { MediaCell, MediaTypeTag } from "@/components/media/MediaThumb";
import { ApprovalTag } from "@/components/playlist/ApprovalTag";
import { itemsOfZone, loopSeconds, secondsOf } from "@/components/playlist/playback";
import PlaybackBar from "@/components/playlist/PlaybackBar";
import PlaylistScreen from "@/components/playlist/PlaylistScreen";
import PlaylistSteps from "@/components/playlist/PlaylistSteps";
import { usePlayback } from "@/components/playlist/usePlayback";
import { usePlaylistActions } from "@/components/playlist/usePlaylistActions";
import type { PlaylistDto, PlaylistItemDto } from "@/dto";

export default function PlaylistContent({
  playlist,
  items,
  targetCount,
}: {
  playlist: PlaylistDto;
  items: PlaylistItemDto[];
  targetCount: number;
}) {
  const actions = usePlaylistActions();
  const zones = playlist.layout?.zonesJson ?? [];
  const duration = loopSeconds(items, zones);
  const playback = usePlayback(duration);
  const isPortrait = layoutRatio(playlist.layout) < 1;

  return (
    <div className="flex flex-1 max-lg:flex-col">
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className={isPortrait ? "w-full max-w-[280px]" : "w-full max-w-[640px]"}>
          <PlaylistScreen
            layout={playlist.layout}
            items={items}
            time={playback.time}
            playing={playback.playing}
          />
          <div className="mt-2">
            <PlaybackBar playback={playback} duration={duration} />
          </div>
        </div>

        {zones.map((zone, i) => {
          const zoneItems = itemsOfZone(items, zone.id);
          return (
            <section key={zone.id} className="overflow-hidden rounded-lg border border-border">
              <h3 className="flex h-9 items-center gap-2 border-b border-border bg-surface-2 px-3 font-semibold">
                {zone.label || `Vùng ${i + 1}`}
                <span className="text-xs font-normal text-muted-foreground">
                  {zoneItems.length} media
                </span>
              </h3>
              {zoneItems.length ? (
                <ol className="divide-y divide-border">
                  {zoneItems.map((item, index) => (
                    <li key={item.id} className="flex h-12 items-center gap-3 px-3">
                      <span className="w-5 text-xs text-muted-foreground tabular-nums">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <MediaCell media={item.media} />
                      </div>
                      {item.media && (
                        <MediaTypeTag fileType={item.media.fileType} className="max-sm:hidden" />
                      )}
                      <span className="w-16 text-right text-ink-2 tabular-nums">
                        {secondsOf(item)} giây
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="px-3 py-3 text-muted-foreground">Vùng này chưa có media.</p>
              )}
            </section>
          );
        })}
      </div>

      <aside className="flex shrink-0 flex-col gap-5 border-border p-5 max-lg:border-t lg:w-[300px] lg:border-l">
        <InfoList
          title="Thuộc tính"
          items={[
            { label: "Trạng thái", value: <ApprovalTag status={playlist.approvalStatus} /> },
            {
              label: "Hoạt động",
              value: (
                <span className="flex items-center gap-2">
                  <ActiveSwitch
                    active={!playlist.isDeleted}
                    name={playlist.name}
                    offMessage="Danh sách phát ngừng chiếu trên mọi màn hình đang dùng nó."
                    onToggle={() => actions.toggle(playlist)}
                  />
                  {playlist.isDeleted ? "Đã tắt" : "Đang bật"}
                </span>
              ),
            },
            { label: "Bố cục", value: <LayoutCell layout={playlist.layout} /> },
            { label: "Vòng phát", value: formatClock(duration) },
            { label: "Số media", value: items.length },
            { label: "Số lịch phát", value: targetCount },
            { label: "Người tạo", value: playlist.createdByName },
            {
              label: "Ngày tạo",
              value: formatDateTime(playlist.createdAt, "DD/MM/YYYY HH:mm"),
            },
          ]}
        />
        <PlaylistSteps playlist={playlist} itemCount={items.length} targetCount={targetCount} />
      </aside>
    </div>
  );
}
