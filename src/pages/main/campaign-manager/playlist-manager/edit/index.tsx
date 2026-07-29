import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import type { PlaylistDto } from "@/dto/playlist.dto";
import { usePlaylistDetail } from "@/hooks/playlist";
import { useRouter } from "@/routes/hooks";
import { useParams } from "react-router-dom";
import AddPlaylistPage from "../add";

export default function EditPlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = usePlaylistDetail(id);

  if (isLoading) {
    return (
      <BaseView isLoading>
        <div />
      </BaseView>
    );
  }

  if (!data) {
    return (
      <BaseView>
        <p className="p-6 text-sm text-muted-foreground">Không tìm thấy playlist</p>
      </BaseView>
    );
  }

  if (data.approvalStatus === enumData.PLAYLIST_STATUS.APPROVED.code) {
    return (
      <BaseView>
        <div className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            Playlist đã duyệt không thể chỉnh sửa. Vui lòng tạo playlist mới hoặc thiết lập lịch
            phát.
          </p>
          <Button variant="outline" onClick={() => router.back()}>
            Quay lại
          </Button>
        </div>
      </BaseView>
    );
  }

  if (data.approvalStatus === enumData.PLAYLIST_STATUS.PENDING_APPROVAL.code) {
    return (
      <BaseView>
        <div className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            Playlist đang chờ duyệt, không thể chỉnh sửa.
          </p>
          <Button variant="outline" onClick={() => router.back()}>
            Quay lại
          </Button>
        </div>
      </BaseView>
    );
  }

  return <AddPlaylistPage initData={data as PlaylistDto} />;
}
