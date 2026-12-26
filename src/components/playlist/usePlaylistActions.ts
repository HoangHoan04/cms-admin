import { ROUTES } from "@/common/constants";
import { useConfirm } from "@/components/layout/confirm";
import type { PlaylistDto } from "@/dto";
import {
  useApprovePlaylist,
  useRejectPlaylist,
  useSubmitPlaylistApproval,
  useTogglePlaylistStatus,
} from "@/hooks/playlist";

type Target = Pick<PlaylistDto, "id" | "name" | "isDeleted">;

const { PLAYLIST_MANAGER, SCHEDULE_MANAGER } = ROUTES.MAIN.CAMPAIGN_MANAGER.children;

export const playlistPaths = {
  list: PLAYLIST_MANAGER.path,
  add: PLAYLIST_MANAGER.children.ADD_PLAYLIST.path,
  detail: (id: string) => PLAYLIST_MANAGER.children.DETAIL_PLAYLIST.path.replace(":id", id),
  edit: (id: string) => PLAYLIST_MANAGER.children.EDIT_PLAYLIST.path.replace(":id", id),
  schedule: (id: string) =>
    SCHEDULE_MANAGER.children.ASSIGN_SCHEDULE.path.replace(":playlistId", id),
};

export const isEditable = (playlist: Pick<PlaylistDto, "approvalStatus">) =>
  playlist.approvalStatus === "DRAFT" || playlist.approvalStatus === "REJECTED";

/** Các thao tác đổi trạng thái của danh sách phát, kèm hộp thoại xác nhận */
export const usePlaylistActions = () => {
  const confirm = useConfirm();
  const { onSubmit } = useSubmitPlaylistApproval();
  const { onApprove } = useApprovePlaylist();
  const { onReject } = useRejectPlaylist();
  const { onToggleStatus } = useTogglePlaylistStatus();

  return {
    submit: (playlist: Target, onDone?: () => void) =>
      confirm({
        title: `Gửi duyệt danh sách phát ${playlist.name}?`,
        message: "Danh sách phát bị khoá sửa cho tới khi có kết quả duyệt.",
        confirmText: "Gửi duyệt",
        onConfirm: async () => {
          await onSubmit(playlist.id);
          onDone?.();
        },
      }),
    approve: (playlist: Target) =>
      confirm({
        title: `Duyệt danh sách phát ${playlist.name}?`,
        message: "Sau khi duyệt, nội dung bị khoá sửa và có thể đặt lịch phát.",
        confirmText: "Duyệt",
        onConfirm: () => onApprove(playlist.id),
      }),
    reject: (playlist: Target) =>
      confirm({
        title: `Từ chối danh sách phát ${playlist.name}?`,
        message: "Người tạo có thể sửa lại rồi gửi duyệt lần nữa.",
        confirmText: "Từ chối",
        destructive: true,
        reason: { label: "Lý do", placeholder: "Ví dụ: logo bị mờ ở vùng chính", required: true },
        onConfirm: (reason) => onReject({ id: playlist.id, reason }),
      }),
    toggle: (playlist: Target) =>
      onToggleStatus({ id: playlist.id, isDeleted: !playlist.isDeleted }),
  };
};
