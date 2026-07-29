import { ROUTES } from "@/common/constants";
import { enumData, type ApprovalStatus } from "@/common/enums";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusTag } from "@/components/ui/status-tag";
import {
  useListPlaylistItems,
  usePlaylistDetail,
  useSubmitPlaylistApproval,
} from "@/hooks/playlist";
import { useRouter } from "@/routes/hooks";
import { Globe, ImageIcon, Music, Play, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useWizard } from "./PlaylistWizardProvider";

const FILE_TYPE_ICON: Record<string, typeof Play> = {
  VIDEO: Play,
  IMAGE: ImageIcon,
  AUDIO: Music,
  HTML5: Globe,
  STREAM: Globe,
};

export function StepPreview({ onBack }: { onNext?: () => void; onBack: () => void }) {
  const { state } = useWizard();
  const router = useRouter();
  const { data: playlistData, refetch: refetchPlaylist } = usePlaylistDetail(state.playlistId);
  const { data: listItems } = useListPlaylistItems(
    state.playlistId ? { playlistId: state.playlistId } : null,
  );
  const { onSubmit, isLoading: submitting } = useSubmitPlaylistApproval();

  const isPortrait = state.selectedLayout?.orientation === enumData.ORIENTATIONS.PORTRAIT.code;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const screenW = state.selectedLayout?.width || 1920;
  const screenH = state.selectedLayout?.height || 1080;

  const approvalStatus =
    playlistData?.approvalStatus ||
    (state.isEdit ? undefined : enumData.PLAYLIST_STATUS.DRAFT.code);
  const canSubmit =
    approvalStatus === enumData.PLAYLIST_STATUS.DRAFT.code ||
    approvalStatus === enumData.PLAYLIST_STATUS.REJECTED.code;

  const items = useMemo(() => {
    const src = listItems || playlistData?.playlistItems || state.items || [];
    return src.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  }, [listItems, playlistData, state.items]);

  const itemsByZone = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of items) {
      const list = map.get(item.zoneId) || [];
      list.push(item);
      map.set(item.zoneId, list);
    }
    for (const [, list] of map) list.sort((a, b) => a.sortOrder - b.sortOrder);
    return map;
  }, [items]);

  const zoneItems = useMemo(() => {
    const result: { zoneId: string; label: string; items: typeof items }[] = [];
    for (const zone of state.zones) {
      const list = itemsByZone.get(zone.id) || [];
      result.push({
        zoneId: zone.id,
        label: zone.label || zone.id,
        items: list,
      });
    }
    return result;
  }, [state.zones, itemsByZone]);

  const [previewIndex, setPreviewIndex] = useState(0);
  const mockupInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length === 0) return;
    const current = items[previewIndex];
    const ms = (current.displayDuration || 10) * 1000;
    timerRef.current = setTimeout(() => {
      setPreviewIndex((prev) => (prev + 1) % items.length);
    }, ms);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [previewIndex, items]);

  const currentPreview = items[previewIndex];

  const goToList = () => {
    router.push(ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.path);
  };

  const handleSubmitApproval = async () => {
    if (!state.playlistId) return;
    await onSubmit(state.playlistId);
    await refetchPlaylist();
    goToList();
  };

  return (
    <div className="space-y-4">
      {approvalStatus && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Trạng thái:</span>
          <StatusTag
            colorClass={enumData.PLAYLIST_STATUS[approvalStatus as ApprovalStatus]?.colorClass}
            value={
              enumData.PLAYLIST_STATUS[approvalStatus as ApprovalStatus]?.name || approvalStatus
            }
          />
        </div>
      )}

      <div className="flex items-center justify-center">
        <div
          className={`relative rounded-2xl border-4 border-foreground/20 bg-black overflow-hidden shadow-2xl ${isPortrait ? "w-65" : "w-full max-w-3xl"}`}
          style={{ aspectRatio: `${screenW} / ${screenH}` }}
        >
          <div ref={mockupInnerRef} className="absolute inset-0">
            {state.zones.map((zone) => {
              const zoneItemList = itemsByZone.get(zone.id) || [];
              const activeItem =
                currentPreview && zoneItemList.some((i) => i.id === currentPreview.id)
                  ? currentPreview
                  : zoneItemList[0] || null;
              const media = activeItem?.media;

              return (
                <div
                  key={zone.id}
                  className="absolute flex items-center justify-center overflow-hidden"
                  style={{
                    left: `${zone.x}%`,
                    top: `${zone.y}%`,
                    width: `${zone.width}%`,
                    height: `${zone.height}%`,
                  }}
                >
                  {media?.fileUrl ? (
                    <>
                      {media.fileType === "IMAGE" && (
                        <img
                          src={media.fileUrl}
                          alt={media.name}
                          className="w-full h-full object-contain"
                          loading="eager"
                        />
                      )}
                      {media.fileType === "VIDEO" && (
                        <video
                          src={media.fileUrl}
                          className="w-full h-full object-contain"
                          autoPlay
                          muted
                          loop
                          playsInline
                        />
                      )}
                      {media.fileType === "AUDIO" && (
                        <div className="flex flex-col items-center justify-center gap-1 text-white/70">
                          <Music className="size-8" />
                          <span className="text-[10px] truncate max-w-[90%] text-center">
                            {media.name}
                          </span>
                        </div>
                      )}
                      {media.fileType === "HTML5" && (
                        <iframe
                          src={media.fileUrl}
                          className="w-full h-full border-0"
                          title={media.name}
                          sandbox="allow-scripts"
                        />
                      )}
                      {media.fileType === "STREAM" && (
                        <div className="flex flex-col items-center justify-center gap-1 text-white/70">
                          <Globe className="size-8" />
                          <span className="text-[10px] truncate max-w-[90%] text-center">
                            {media.name}
                          </span>
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/70 to-transparent p-1.5 pointer-events-none">
                        <div className="text-[9px] text-white/80 truncate">{media.name}</div>
                        <div className="text-[8px] text-white/50">
                          {activeItem?.displayDuration}s
                        </div>
                      </div>
                    </>
                  ) : zoneItemList.length > 0 ? (
                    (() => {
                      const firstMedia = zoneItemList[0]?.media;
                      const Icon = firstMedia ? FILE_TYPE_ICON[firstMedia.fileType] || Play : Play;
                      const label = firstMedia?.name || zoneItemList[0]?.mediaId;
                      return (
                        <div className="flex flex-col items-center justify-center gap-1 text-white/40">
                          <Icon className="size-6" />
                          <span className="text-[10px] truncate max-w-[90%] text-center">
                            {label}
                          </span>
                        </div>
                      );
                    })()
                  ) : (
                    <span className="text-[10px] text-white/40">{zone.label || zone.id}</span>
                  )}
                </div>
              );
            })}

            {isPortrait && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-black rounded-b-xl flex items-center justify-center gap-1">
                <div className="w-2 h-2 rounded-full bg-zinc-700" />
              </div>
            )}
          </div>
        </div>
      </div>

      {items.length > 0 && (
        <div className="text-center text-xs text-muted-foreground">
          Đang phát:{" "}
          <span className="font-medium text-foreground">
            {currentPreview?.media?.name || currentPreview?.mediaId}
          </span>
          {" · "}Zone: {currentPreview?.zoneId}
          {" · "}Còn lại: {items.length - previewIndex}/{items.length}
        </div>
      )}

      {items.length === 0 && (
        <div className="text-center text-xs text-muted-foreground py-4">
          Chưa có media để xem trước
        </div>
      )}

      <Card>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {zoneItems.map((z) => (
              <div key={z.zoneId} className="rounded-md border p-2">
                <div className="font-medium text-muted-foreground mb-1">{z.label}</div>
                <div className="space-y-1">
                  {z.items.length === 0 && <span className="text-muted-foreground">Trống</span>}
                  {z.items.slice(0, 3).map((item) => (
                    <div key={item.id} className="truncate text-foreground/80">
                      · {item.media?.name || item.mediaId}
                      <span className="text-muted-foreground ml-1">({item.displayDuration}s)</span>
                    </div>
                  ))}
                  {z.items.length > 3 && (
                    <div className="text-muted-foreground">+{z.items.length - 3} nữa</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="outline" onClick={onBack}>
          Quay lại chỉnh sửa media
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={goToList}>
            Lưu nháp
          </Button>
          {canSubmit && (
            <Button onClick={handleSubmitApproval} disabled={submitting || items.length === 0}>
              <Send className="size-4 mr-2" />
              {submitting ? "Đang gửi..." : "Gửi duyệt"}
            </Button>
          )}
          {!canSubmit && <Button onClick={goToList}>Hoàn tất</Button>}
        </div>
      </div>
    </div>
  );
}
