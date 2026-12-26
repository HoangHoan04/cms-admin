import { EmptyState } from "@/components/common/EmptyState";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import {
  isEditable,
  playlistPaths,
  usePlaylistActions,
} from "@/components/playlist/usePlaylistActions";
import TargetTable from "@/components/schedule/TargetTable";
import { Button } from "@/components/ui/button";
import type { PlaylistDto } from "@/dto";
import { useListPlaylistItems, useListPlaylistTargets, usePlaylistDetail } from "@/hooks/playlist";
import { CalendarPlus, Check, ListVideo, Pencil, Send, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PlaylistContent from "./PlaylistContent";

export default function DetailPlaylistPage() {
  const { id } = useParams();
  const { data: playlist, isLoading } = usePlaylistDetail(id);
  const { data: items = [] } = useListPlaylistItems(id ? { playlistId: id } : null);
  const approved = playlist?.approvalStatus === "APPROVED";
  // Máy chủ báo lỗi khi hỏi lịch của danh sách phát chưa duyệt
  const targets = useListPlaylistTargets(approved ? id : undefined);

  if (isLoading) return <BaseView isLoading />;
  if (!playlist) {
    return (
      <BaseView>
        <EmptyState icon={ListVideo} title="Không tìm thấy danh sách phát này">
          <Button variant="outline" asChild>
            <Link to={playlistPaths.list}>Về danh sách</Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }

  return (
    <BaseView
      title={playlist.name}
      className="flex flex-col"
      actions={<HeaderButtons playlist={playlist} canSubmit={items.length > 0} />}
      tabs={[
        {
          key: "content",
          title: "Nội dung",
          content: (
            <PlaylistContent
              playlist={playlist}
              items={items}
              targetCount={targets.data?.length ?? 0}
            />
          ),
        },
        {
          key: "schedule",
          title: "Lịch phát",
          content: (
            <TargetTable
              data={targets.data ?? []}
              loading={targets.isLoading}
              error={targets.error}
              emptyAction={
                approved && (
                  <Button asChild>
                    <Link to={playlistPaths.schedule(playlist.id)}>Đặt lịch</Link>
                  </Button>
                )
              }
            />
          ),
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: (
            <div className="w-full max-w-3xl p-5">
              <ActionLog functionType="PlaylistEntity" functionId={playlist.id} />
            </div>
          ),
        },
      ]}
    />
  );
}

function HeaderButtons({ playlist, canSubmit }: { playlist: PlaylistDto; canSubmit: boolean }) {
  const actions = usePlaylistActions();
  const status = playlist.approvalStatus;

  return (
    <>
      {isEditable(playlist) && (
        <>
          <Button variant="outline" asChild>
            <Link to={playlistPaths.edit(playlist.id)}>
              <Pencil />
              Chỉnh sửa
            </Link>
          </Button>
          <Button disabled={!canSubmit} onClick={() => actions.submit(playlist)}>
            <Send />
            Gửi duyệt
          </Button>
        </>
      )}
      {status === "PENDING_APPROVAL" && (
        <>
          <Button variant="destructive-outline" onClick={() => actions.reject(playlist)}>
            <X />
            Từ chối
          </Button>
          <Button onClick={() => actions.approve(playlist)}>
            <Check />
            Duyệt
          </Button>
        </>
      )}
      {status === "APPROVED" && (
        <Button asChild>
          <Link to={playlistPaths.schedule(playlist.id)}>
            <CalendarPlus />
            Đặt lịch
          </Link>
        </Button>
      )}
    </>
  );
}
