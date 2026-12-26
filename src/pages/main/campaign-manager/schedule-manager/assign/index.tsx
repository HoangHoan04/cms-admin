import { formatClock, targetName } from "@/common/helpers";
import { EmptyState } from "@/components/common/EmptyState";
import { layoutRatio } from "@/components/common/LayoutPreview";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import { ApprovalTag } from "@/components/playlist/ApprovalTag";
import { loopSeconds } from "@/components/playlist/playback";
import PlaylistScreen from "@/components/playlist/PlaylistScreen";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import TargetTable from "@/components/schedule/TargetTable";
import { Button } from "@/components/ui/button";
import type { PlaylistTargetDto } from "@/dto";
import {
  useDeletePlaylistTarget,
  useListPlaylistItems,
  useListPlaylistTargets,
  usePlaylistDetail,
  useTogglePlaylistTargetStatus,
} from "@/hooks/playlist";
import { Eye, ListVideo, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ScheduleForm from "../ScheduleForm";

export default function ScheduleAssignPage() {
  const { playlistId } = useParams();
  const confirm = useConfirm();
  const { data: playlist, isLoading } = usePlaylistDetail(playlistId);
  const { data: items = [] } = useListPlaylistItems(playlistId ? { playlistId } : null);
  const approved = playlist?.approvalStatus === "APPROVED";
  // Máy chủ báo lỗi khi hỏi lịch của danh sách phát chưa duyệt
  const targets = useListPlaylistTargets(approved ? playlistId : undefined);
  const { onToggleTargetStatus } = useTogglePlaylistTargetStatus();
  const { onDeleteTarget } = useDeletePlaylistTarget();
  const [form, setForm] = useState<{ target?: PlaylistTargetDto } | null>(null);

  if (isLoading) return <BaseView isLoading />;
  if (!playlist) {
    return (
      <BaseView>
        <EmptyState icon={ListVideo} title="Không tìm thấy danh sách phát này" />
      </BaseView>
    );
  }

  const zones = playlist.layout?.zonesJson ?? [];
  const addButton = approved && (
    <Button onClick={() => setForm({})}>
      <Plus />
      Thêm lịch
    </Button>
  );

  const toggle = (row: PlaylistTargetDto) =>
    confirm({
      title: row.isActive
        ? `Tắt lịch phát tới ${targetName(row)}?`
        : `Bật lại lịch phát tới ${targetName(row)}?`,
      message: row.isActive
        ? "Màn hình sẽ chuyển sang lịch ưu tiên kế tiếp. Bạn có thể bật lại bất cứ lúc nào."
        : "Lịch được áp dụng lại ngay nếu đang trong thời hạn.",
      confirmText: row.isActive ? "Tắt lịch" : "Bật lịch",
      onConfirm: () => onToggleTargetStatus({ id: row.id, isActive: !row.isActive }),
    });

  const remove = (row: PlaylistTargetDto) =>
    confirm({
      title: `Xoá lịch phát tới ${targetName(row)}?`,
      message: "Lịch bị xoá hẳn và không khôi phục được.",
      confirmText: "Xoá lịch",
      destructive: true,
      onConfirm: () => onDeleteTarget(row.id),
    });

  return (
    <BaseView
      title={playlist.name}
      className="flex flex-col"
      actions={
        <>
          <Button variant="outline" asChild>
            <Link to={playlistPaths.detail(playlist.id)}>
              <Eye />
              Xem nội dung
            </Link>
          </Button>
          {addButton}
        </>
      }
    >
      <div className="flex shrink-0 items-center gap-4 border-b border-border px-5 py-4">
        <div style={{ width: 72 * layoutRatio(playlist.layout) }} className="shrink-0">
          <PlaylistScreen layout={playlist.layout} items={items} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{playlist.name}</h2>
            <ApprovalTag status={playlist.approvalStatus} />
          </div>
          <p className="mt-1 text-muted-foreground">
            {playlist.layout?.name}, {items.length} media, vòng phát{" "}
            {formatClock(loopSeconds(items, zones))}
          </p>
          {!approved && (
            <p className="mt-1 text-warn">Cần duyệt danh sách phát trước khi thêm lịch.</p>
          )}
        </div>
      </div>
      <TargetTable
        data={targets.data ?? []}
        loading={targets.isLoading}
        error={targets.error}
        onRefresh={targets.refetch}
        onRowClick={(row) => setForm({ target: row })}
        emptyAction={addButton}
        rowActions={[
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => setForm({ target: row }),
          },
          {
            key: "off",
            label: "Tắt lịch",
            icon: Pause,
            visible: (row) => row.isActive,
            onClick: toggle,
          },
          {
            key: "on",
            label: "Bật lịch",
            icon: Play,
            visible: (row) => !row.isActive,
            onClick: toggle,
          },
          {
            key: "delete",
            label: "Xoá lịch",
            icon: Trash2,
            destructive: true,
            onClick: remove,
          },
        ]}
      />
      {form && (
        <ScheduleForm playlist={playlist} target={form.target} onClose={() => setForm(null)} />
      )}
    </BaseView>
  );
}
