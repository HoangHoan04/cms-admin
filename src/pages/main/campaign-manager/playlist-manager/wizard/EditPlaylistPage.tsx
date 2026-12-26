import { EmptyState } from "@/components/common/EmptyState";
import BaseView from "@/components/layout/BaseView";
import {
  isEditable,
  playlistPaths,
  usePlaylistActions,
} from "@/components/playlist/usePlaylistActions";
import { Button } from "@/components/ui/button";
import type { PlaylistDto } from "@/dto";
import { useListPlaylistItems, usePlaylistDetail, useUpdatePlaylist } from "@/hooks/playlist";
import { ArrowLeft, ArrowRight, ListVideo, Lock, Send } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import StepInfo from "./StepInfo";
import StepMedia from "./StepMedia";
import StepPreview from "./StepPreview";
import WizardShell, { type WizardStep } from "./WizardShell";

export default function EditPlaylistPage() {
  const { id } = useParams();
  const { data: playlist, isLoading } = usePlaylistDetail(id);

  if (isLoading) return <BaseView isLoading />;
  if (!playlist || !isEditable(playlist)) {
    return (
      <BaseView title={playlist?.name}>
        <EmptyState
          icon={playlist ? Lock : ListVideo}
          title={
            playlist ? "Danh sách phát này đang khoá sửa" : "Không tìm thấy danh sách phát này"
          }
          description={
            playlist && "Chỉ sửa được khi danh sách phát là bản nháp hoặc đã bị từ chối."
          }
        >
          <Button variant="outline" asChild>
            <Link to={playlist ? playlistPaths.detail(playlist.id) : playlistPaths.list}>
              {playlist ? "Xem chi tiết" : "Về danh sách"}
            </Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }
  return <EditWizard key={playlist.id} playlist={playlist} />;
}

function EditWizard({ playlist }: { playlist: PlaylistDto }) {
  const navigate = useNavigate();
  const actions = usePlaylistActions();
  const [searchParams, setSearchParams] = useSearchParams();
  const step = (searchParams.get("step") ?? "info") as WizardStep;
  const goTo = (next: WizardStep) => setSearchParams({ step: next }, { replace: true });

  const { data: items = [], isLoading: loadingItems } = useListPlaylistItems({
    playlistId: playlist.id,
  });
  const { onUpdatePlaylist, isLoading: saving } = useUpdatePlaylist({ silent: true });
  const [info, setInfo] = useState({ name: playlist.name, layoutId: playlist.layoutId });
  const layoutChanged = info.layoutId !== playlist.layoutId;

  /** Lưu tên và bố cục nếu có thay đổi. Trả về false khi chưa lưu được. */
  const saveInfo = async () => {
    const name = info.name.trim();
    if (!name || !info.layoutId) return false;
    if (name === playlist.name && !layoutChanged) return true;
    try {
      await onUpdatePlaylist({ id: playlist.id, name, layoutId: info.layoutId });
      return true;
    } catch {
      return false;
    }
  };

  const changeStep = async (next: WizardStep) => {
    if (step !== "info" || (await saveInfo())) goTo(next);
  };
  const saveAndExit = async () => {
    if (await saveInfo()) void navigate(playlistPaths.detail(playlist.id));
  };

  const draftButton = (
    <Button variant="outline" disabled={saving} onClick={() => void saveAndExit()}>
      Lưu nháp
    </Button>
  );
  const shell = { title: playlist.name, onStep: (s: WizardStep) => void changeStep(s) };

  if (step === "media") {
    return (
      <WizardShell
        {...shell}
        step="media"
        back={
          <Button variant="ghost" onClick={() => goTo("info")}>
            <ArrowLeft />
            Quay lại
          </Button>
        }
        footer={
          <>
            {draftButton}
            <Button disabled={!items.length} onClick={() => goTo("preview")}>
              Xem trước
              <ArrowRight />
            </Button>
          </>
        }
      >
        <StepMedia playlist={playlist} items={items} loading={loadingItems} />
      </WizardShell>
    );
  }

  if (step === "preview") {
    return (
      <WizardShell
        {...shell}
        step="preview"
        back={
          <Button variant="ghost" onClick={() => goTo("media")}>
            <ArrowLeft />
            Sửa media
          </Button>
        }
        footer={
          <>
            {draftButton}
            <Button
              disabled={!items.length}
              onClick={() =>
                actions.submit(playlist, () => void navigate(playlistPaths.detail(playlist.id)))
              }
            >
              <Send />
              Gửi duyệt
            </Button>
          </>
        }
      >
        <StepPreview playlist={playlist} items={items} />
      </WizardShell>
    );
  }

  return (
    <WizardShell
      {...shell}
      step="info"
      footer={
        <>
          {draftButton}
          <Button disabled={saving} onClick={() => void changeStep("media")}>
            Tiếp tục
            <ArrowRight />
          </Button>
        </>
      }
    >
      <StepInfo
        value={info}
        onChange={setInfo}
        showErrors
        note={
          layoutChanged && items.length
            ? "Đổi bố cục thì các media đã ghép cần được xếp lại vào vùng mới."
            : undefined
        }
      />
    </WizardShell>
  );
}
