import { enumData } from "@/common/enums";
import { formatDuration } from "@/common/helpers/formatHelper";
import LoadingScreen from "@/components/common/LoadingScreen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusTag } from "@/components/ui/status-tag";
import { useSelectBoxMedia } from "@/hooks/media";
import {
  useAddPlaylistItem,
  useListPlaylistItems,
  useRemovePlaylistItem,
  useReorderPlaylistItems,
} from "@/hooks/playlist";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, Film, PlusCircle, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useWizard } from "./PlaylistWizardProvider";

function nextSortOrder(items: { zoneId: string; sortOrder: number }[], zoneId: string) {
  const zoneItems = items.filter((i) => i.zoneId === zoneId);
  if (zoneItems.length === 0) return 1;
  return Math.max(...zoneItems.map((i) => i.sortOrder)) + 1;
}

export function StepMedia({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { state, dispatch, completeStep } = useWizard();
  const { data: mediaOptions } = useSelectBoxMedia();
  const {
    data: listItems,
    isLoading: loadingItems,
    refetch,
  } = useListPlaylistItems(state.playlistId ? { playlistId: state.playlistId } : null);
  const { onAddItem } = useAddPlaylistItem({ silent: true });
  const { onRemoveItem } = useRemovePlaylistItem({ silent: true });
  const { onReorder } = useReorderPlaylistItems({ silent: true });

  const [mediaId, setMediaId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [duration, setDuration] = useState(10);
  const [loading, setLoading] = useState(false);

  const mediaAnchorRef = useComboboxAnchor();
  const zoneAnchorRef = useComboboxAnchor();

  const zones = state.zones;
  const items = useMemo(() => {
    const src = listItems || state.items || [];
    return src.slice().sort((a, b) => {
      const zoneCmp = a.zoneId.localeCompare(b.zoneId);
      return zoneCmp !== 0 ? zoneCmp : a.sortOrder - b.sortOrder;
    });
  }, [listItems, state.items]);

  useEffect(() => {
    if (listItems) {
      dispatch({ type: "SET_ITEMS", payload: listItems });
    }
  }, [listItems, dispatch]);

  const zonesWithMedia = new Set(items.map((i) => i.zoneId));
  const zonesMissing = zones.filter((z) => !zonesWithMedia.has(z.id));
  const allZonesHaveMedia = zones.length > 0 && zonesMissing.length === 0;

  const selectedMedia = mediaOptions?.find((o) => o.id === mediaId);
  const SelectedMediaIcon = selectedMedia
    ? enumData.FILE_TYPE[selectedMedia.fileType]?.icon || Film
    : Film;

  const selectedZone = zones.find((z) => z.id === zoneId);

  const handleMediaChange = (id: string) => {
    setMediaId(id);
    const m = mediaOptions?.find((opt) => opt.id === id);
    if (m?.duration) setDuration(m.duration);
  };

  const handleAdd = async () => {
    if (!mediaId || !zoneId || !state.playlistId) return;
    setLoading(true);
    try {
      await onAddItem({
        playlistId: state.playlistId,
        mediaId,
        zoneId,
        displayDuration: duration,
        sortOrder: nextSortOrder(items, zoneId),
      });
      setMediaId("");
      setZoneId("");
      setDuration(10);
      await refetch();
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (itemId: string) => {
    await onRemoveItem(itemId);
    await refetch();
  };

  const handleMove = async (itemId: string, direction: "up" | "down") => {
    if (!state.playlistId) return;

    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    const zoneItems = items
      .filter((i) => i.zoneId === item.zoneId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = zoneItems.findIndex((i) => i.id === itemId);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= zoneItems.length) return;

    await onReorder({
      playlistId: state.playlistId,
      items: [
        { id: zoneItems[idx].id, sortOrder: zoneItems[swapIdx].sortOrder },
        { id: zoneItems[swapIdx].id, sortOrder: zoneItems[idx].sortOrder },
      ],
    });
    await refetch();
  };

  const handleContinue = () => {
    completeStep("media");
    onNext();
  };

  if (!state.playlistId) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Vui lòng hoàn thành bước thông tin playlist trước.
        </p>
        <Button variant="outline" onClick={onBack}>
          Quay lại
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {zonesMissing.length > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <StatusTag severity="warning" value={`${zonesMissing.length} zone chưa có media`} />
          <span className="text-xs text-amber-700 dark:text-amber-400">
            {zonesMissing.map((z) => z.label || z.id).join(", ")}
          </span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Film className="size-4" /> Thêm media
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-3 items-end">
            <div>
              <Label className="text-xs mb-4">Media</Label>
              <Combobox value={mediaId} onValueChange={(v) => handleMediaChange(v || "")}>
                <div ref={mediaAnchorRef} className="w-full">
                  <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ComboboxValue>
                      {selectedMedia ? (
                        <span className="flex items-center gap-1.5">
                          <SelectedMediaIcon
                            className={cn(
                              "size-3.5 shrink-0",
                              enumData.FILE_TYPE[selectedMedia.fileType]?.color,
                            )}
                          />
                          {selectedMedia.name}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Chọn media</span>
                      )}
                    </ComboboxValue>
                  </ComboboxTrigger>
                </div>
                <ComboboxContent
                  anchor={mediaAnchorRef}
                  className="min-w-0 w-[--anchor-width]"
                  align="start"
                >
                  <ComboboxList>
                    {(mediaOptions || []).map((m) => {
                      const Icon = enumData.FILE_TYPE[m.fileType]?.icon || Film;
                      return (
                        <ComboboxItem key={m.id} value={m.id}>
                          <span className="flex items-center gap-1.5">
                            <Icon
                              className={cn(
                                "size-4 shrink-0",
                                enumData.FILE_TYPE[m.fileType]?.color,
                              )}
                            />
                            <span className="truncate">{m.name}</span>
                            {m.duration != null && (
                              <span className="text-xs text-muted-foreground shrink-0 ml-auto">
                                {formatDuration(m.duration)}
                              </span>
                            )}
                          </span>
                        </ComboboxItem>
                      );
                    })}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            <div>
              <Label className="text-xs mb-4">Zone</Label>
              <Combobox value={zoneId} onValueChange={(v) => setZoneId(v || "")}>
                <div ref={zoneAnchorRef} className="w-full">
                  <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ComboboxValue>
                      {selectedZone ? (
                        selectedZone.label || selectedZone.id
                      ) : (
                        <span className="text-muted-foreground">Chọn vùng</span>
                      )}
                    </ComboboxValue>
                  </ComboboxTrigger>
                </div>
                <ComboboxContent
                  anchor={zoneAnchorRef}
                  className="min-w-0 w-[--anchor-width]"
                  align="start"
                >
                  <ComboboxList>
                    {zones.map((z) => (
                      <ComboboxItem key={z.id} value={z.id}>
                        {z.label || z.id}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            <div className="w-32">
              <Label className="text-xs mb-4">Thời lượng (giây)</Label>
              <Input type="number" value={duration} disabled className="h-9" />
            </div>
            <div>
              <Button onClick={handleAdd} disabled={loading || !mediaId || !zoneId} className="h-9">
                <PlusCircle className="size-4 mr-1" /> Thêm
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Film className="size-4" /> Media trong playlist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5 max-h-90 overflow-y-auto">
            {loadingItems && items.length === 0 && <LoadingScreen />}
            {items.map((item) => {
              const m = mediaOptions?.find((x) => x.id === item.mediaId);
              const Icon = m ? enumData.FILE_TYPE[m.fileType]?.icon || Film : Film;
              const colorClass = m ? enumData.FILE_TYPE[m.fileType]?.color : "";
              const zone = zones.find((z) => z.id === item.zoneId);
              const zoneItems = items
                .filter((i) => i.zoneId === item.zoneId)
                .sort((a, b) => a.sortOrder - b.sortOrder);
              const idxInZone = zoneItems.findIndex((i) => i.id === item.id);

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-2 items-center rounded-md border p-2.5"
                >
                  <span className="text-xs text-muted-foreground font-mono w-6 text-right shrink-0">
                    #{item.sortOrder}
                  </span>
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={cn("size-4 shrink-0", colorClass)} />
                    <span className="text-sm font-medium truncate">
                      {item.media?.name || item.mediaId}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-md bg-muted/50 shrink-0 truncate max-w-30">
                    {zone?.label || item.zoneId}
                  </span>
                  <span className="text-xs text-muted-foreground w-14 text-right shrink-0">
                    {formatDuration(item.displayDuration)}
                  </span>
                  <div className="flex gap-0.5 shrink-0">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      disabled={idxInZone === 0}
                      onClick={() => handleMove(item.id, "up")}
                    >
                      <ChevronUp className="size-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      disabled={idxInZone === zoneItems.length - 1}
                      onClick={() => handleMove(item.id, "down")}
                    >
                      <ChevronDown className="size-3.5" />
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="text-destructive h-7 w-7 shrink-0"
                    onClick={() => handleRemove(item.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              );
            })}
            {!loadingItems && items.length === 0 && (
              <p className="text-muted-foreground text-sm py-8 text-center">Chưa có media nào</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Quay lại
        </Button>
        <Button onClick={handleContinue} disabled={!allZonesHaveMedia}>
          {allZonesHaveMedia ? "Tiếp tục" : `Còn ${zonesMissing.length} zone trống`}
        </Button>
      </div>
    </div>
  );
}
