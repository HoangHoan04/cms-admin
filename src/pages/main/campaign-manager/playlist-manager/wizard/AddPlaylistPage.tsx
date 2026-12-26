import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import { Button } from "@/components/ui/button";
import type { CreatePlaylistDto } from "@/dto";
import { useCreatePlaylist } from "@/hooks/playlist";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StepInfo from "./StepInfo";
import WizardShell from "./WizardShell";

/** Bước đầu của danh sách phát mới. Tạo xong bản nháp thì chuyển sang trang sửa. */
export default function AddPlaylistPage() {
  const navigate = useNavigate();
  const { onCreatePlaylist, isLoading } = useCreatePlaylist({ silent: true });
  const [value, setValue] = useState<CreatePlaylistDto>({ name: "", layoutId: "" });
  const [showErrors, setShowErrors] = useState(false);

  const save = async (next: (id: string) => string) => {
    setShowErrors(true);
    if (!value.name.trim() || !value.layoutId) return;
    try {
      const { data } = await onCreatePlaylist({ ...value, name: value.name.trim() });
      void navigate(next(data.id), { replace: true });
    } catch {
      // Hook đã báo lỗi, giữ nguyên biểu mẫu để thử lại
    }
  };

  return (
    <WizardShell
      step="info"
      title="Tạo danh sách phát"
      footer={
        <>
          <Button
            variant="outline"
            disabled={isLoading}
            onClick={() => void save(playlistPaths.detail)}
          >
            Lưu nháp
          </Button>
          <Button
            disabled={isLoading}
            onClick={() => void save((id) => `${playlistPaths.edit(id)}?step=media`)}
          >
            Tiếp tục
            <ArrowRight />
          </Button>
        </>
      }
    >
      <StepInfo value={value} onChange={setValue} showErrors={showErrors} />
    </WizardShell>
  );
}
