import { enumData } from "@/common/enums";
import { ZonePreviewSVG } from "@/components/common/ZonePreviewSVG";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { LayoutSelectDto } from "@/dto/layout.dto";
import { useSelectBoxLayout } from "@/hooks/layout";
import { useCreatePlaylist, useUpdatePlaylist } from "@/hooks/playlist";
import { useToast } from "@/store/toastStore";
import { Layout } from "lucide-react";
import { useState } from "react";
import { useWizard } from "./PlaylistWizardProvider";

export function StepInfo({ onNext }: { onNext: () => void }) {
  const { state, dispatch, completeStep } = useWizard();
  const { data: layoutOptions, isLoading: isLayoutLoading } = useSelectBoxLayout();
  const { onCreatePlaylist } = useCreatePlaylist({ silent: true });
  const { onUpdatePlaylist } = useUpdatePlaylist({ silent: true });
  const { showToast } = useToast();

  const [name, setName] = useState(state.name);
  const [layoutId, setLayoutId] = useState(state.layoutId);
  const [saving, setSaving] = useState(false);

  const selectedLayout = layoutOptions?.find((l) => l.id === layoutId) || state.selectedLayout;
  const isFormValid = name.trim().length > 0 && layoutId;

  const handleContinue = async () => {
    if (!isFormValid) return;
    setSaving(true);

    try {
      if (state.isEdit && state.playlistId) {
        await onUpdatePlaylist({
          id: state.playlistId,
          name: name.trim(),
          layoutId,
        });
      } else {
        const res = await onCreatePlaylist({
          name: name.trim(),
          layoutId,
        });

        const newId = res?.data?.id;
        if (!newId) throw new Error("Không nhận được ID playlist");

        dispatch({
          type: "SET_PLAYLIST",
          payload: { id: newId, name: name.trim(), layoutId },
        });
      }

      const layout = layoutOptions?.find((l) => l.id === layoutId) || selectedLayout;
      if (layout) {
        dispatch({ type: "SET_LAYOUT", payload: layout as LayoutSelectDto });
      }

      completeStep("info");
      onNext();
    } catch {
      showToast({
        type: "error",
        title: "Lỗi",
        message: "Không thể lưu playlist",
      });
    } finally {
      setSaving(false);
    }
  };

  const layoutAnchorRef = useComboboxAnchor();
  const selectedLayoutOption = layoutOptions?.find((o) => o.id === layoutId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label className="text-sm font-medium">Tên playlist</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên playlist"
              maxLength={100}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Layout</Label>
            <Combobox
              value={layoutId}
              onValueChange={(v) => setLayoutId(v || "")}
              disabled={isLayoutLoading}
            >
              <div ref={layoutAnchorRef} className="mt-1 w-full">
                <ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50">
                  <ComboboxValue>
                    {selectedLayoutOption ? (
                      selectedLayoutOption.name
                    ) : (
                      <span className="text-muted-foreground">Chọn layout</span>
                    )}
                  </ComboboxValue>
                </ComboboxTrigger>
              </div>
              <ComboboxContent
                anchor={layoutAnchorRef}
                className="min-w-0 w-[--anchor-width]"
                align="start"
              >
                <ComboboxList>
                  {(layoutOptions || []).map((o) => (
                    <ComboboxItem key={o.id} value={o.id}>
                      {o.name}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <Button onClick={handleContinue} disabled={!isFormValid || saving} className="w-full">
            {saving ? "Đang lưu..." : "Tiếp tục"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted-foreground">
            <Layout className="size-4" />
            Xem trước layout
          </div>
          {selectedLayout ? (
            <div
              className={`mx-auto rounded-md border bg-muted p-2 ${
                selectedLayout.orientation === enumData.ORIENTATIONS.PORTRAIT.code
                  ? "max-w-50"
                  : "max-w-full"
              }`}
            >
              <div
                style={{
                  aspectRatio: `${selectedLayout.width || 1920} / ${selectedLayout.height || 1080}`,
                }}
              >
                <ZonePreviewSVG
                  zones={selectedLayout.zonesJson || []}
                  orientation={selectedLayout.orientation}
                  screenWidth={selectedLayout.width}
                  screenHeight={selectedLayout.height}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm border border-dashed rounded-md">
              Chọn layout để xem trước
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
