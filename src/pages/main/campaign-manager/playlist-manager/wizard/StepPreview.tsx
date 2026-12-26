import { formatClock } from "@/common/helpers";
import { InfoList } from "@/components/common/InfoList";
import { LayoutCell, layoutRatio } from "@/components/common/LayoutPreview";
import { ApprovalTag } from "@/components/playlist/ApprovalTag";
import { itemsOfZone, loopSeconds, totalSeconds } from "@/components/playlist/playback";
import PlaybackBar from "@/components/playlist/PlaybackBar";
import PlaylistScreen from "@/components/playlist/PlaylistScreen";
import { usePlayback } from "@/components/playlist/usePlayback";
import { Button } from "@/components/ui/button";
import type { PlaylistDto, PlaylistItemDto } from "@/dto";
import { Info, Maximize } from "lucide-react";
import { useRef } from "react";

export default function StepPreview({
  playlist,
  items,
}: {
  playlist: PlaylistDto;
  items: PlaylistItemDto[];
}) {
  const screenRef = useRef<HTMLDivElement>(null);
  const zones = playlist.layout?.zonesJson ?? [];
  const duration = loopSeconds(items, zones);
  const playback = usePlayback(duration, true);
  const ratio = layoutRatio(playlist.layout);

  return (
    <div className="flex min-h-0 flex-1 max-lg:flex-col max-lg:overflow-y-auto">
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-surface-2 p-8 max-sm:p-4">
        <div
          ref={screenRef}
          style={{ maxWidth: `calc((100dvh - 320px) * ${ratio})` }}
          className="grid w-full place-items-center bg-[#0b0d11] fullscreen:max-w-none!"
        >
          <PlaylistScreen
            layout={playlist.layout}
            items={items}
            time={playback.time}
            playing={playback.playing}
            className="w-full max-h-dvh"
          />
        </div>
        <div className="w-full max-w-[860px]">
          <PlaybackBar playback={playback} duration={duration}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Xem toàn màn hình"
              onClick={() => void screenRef.current?.requestFullscreen()}
            >
              <Maximize />
            </Button>
          </PlaybackBar>
        </div>
      </div>

      <aside className="flex w-full shrink-0 flex-col gap-5 overflow-y-auto border-border p-5 max-lg:border-t lg:w-[300px] lg:border-l">
        <InfoList
          title="Tóm tắt"
          items={[
            { label: "Tên", value: playlist.name },
            { label: "Trạng thái", value: <ApprovalTag status={playlist.approvalStatus} /> },
            { label: "Bố cục", value: <LayoutCell layout={playlist.layout} /> },
            { label: "Vòng phát", value: formatClock(duration) },
            { label: "Số media", value: items.length },
          ]}
        />
        <InfoList
          title="Theo vùng"
          items={zones.map((zone, i) => {
            const zoneItems = itemsOfZone(items, zone.id);
            return {
              label: zone.label || `Vùng ${i + 1}`,
              value: zoneItems.length ? (
                `${zoneItems.length} media, ${totalSeconds(zoneItems)} giây`
              ) : (
                <span className="text-warn">Chưa có media</span>
              ),
            };
          })}
        />
        <p className="flex gap-2 rounded-lg bg-brand-soft px-3 py-2.5 text-xs text-brand-ink">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Sau khi gửi duyệt, danh sách phát bị khoá sửa cho tới khi có kết quả.
        </p>
      </aside>
    </div>
  );
}
