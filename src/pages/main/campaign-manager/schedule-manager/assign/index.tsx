import { enumData, type PlaylistTargetType } from "@/common/enums";
import { formatDate, formatTime, getDayLabel } from "@/common/helpers/formatHelper";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import type {
  CreatePlaylistTargetDto,
  PlaylistTargetDto,
  UpdatePlaylistTargetDto,
} from "@/dto/playlist.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePaginationDevice } from "@/hooks/device";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import {
  useCreatePlaylistTarget,
  useDeletePlaylistTarget,
  useListPlaylistTargets,
  usePlaylistDetail,
  useUpdatePlaylistTarget,
} from "@/hooks/playlist";
import { useSelectBoxTimeSlot } from "@/hooks/time-slot";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import PlaylistTargetSheet from "./components/PlaylistTargetSheet";

function getTargetName(target: PlaylistTargetDto) {
  if (target.device?.name) return target.device.name;
  if (target.branch?.name) return target.branch.name;
  if (target.deviceGroup?.name) return target.deviceGroup.name;
  return target.deviceId || target.branchId || target.deviceGroupId || "—";
}

export default function ScheduleAssignPage() {
  const { playlistId } = useParams<{ playlistId: string }>();
  const router = useRouter();
  const confirmRef = useRef<ActionConfirmRef>(null);

  const { data: playlist, isLoading: loadingPlaylist } = usePlaylistDetail(playlistId);
  const { data: targets, isLoading: loadingTargets, refetch } = useListPlaylistTargets(playlistId);

  const { data: timeSlots } = useSelectBoxTimeSlot();
  const { data: branchOptions } = useSelectBoxBranch();
  const { data: groupOptions } = useSelectBoxDeviceGroup();
  const { data: devices } = usePaginationDevice({
    skip: 0,
    take: 1000,
    where: {},
  });

  const { onCreateTarget } = useCreatePlaylistTarget();
  const { onUpdateTarget } = useUpdatePlaylistTarget();
  const { onDeleteTarget } = useDeletePlaylistTarget();

  const [openCreate, setOpenCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<PlaylistTargetDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlaylistTargetDto | null>(null);

  const targetOptions = useMemo(
    () => ({
      DEVICE: (devices || []).map((d) => ({
        id: d.id,
        name: d.name || d.deviceCode,
      })),
      BRANCH: branchOptions || [],
      DEVICE_GROUP: groupOptions || [],
      ALL: [
        ...(devices || []).map((d) => ({
          id: d.id,
          name: d.name || d.deviceCode,
        })),
        ...(branchOptions || []),
        ...(groupOptions || []),
      ],
    }),
    [devices, branchOptions, groupOptions],
  );

  const handleCreate = async (payload: CreatePlaylistTargetDto) => {
    await onCreateTarget({ ...payload, playlistId: playlistId! });
    await refetch();
  };

  const handleUpdate = async (payload: UpdatePlaylistTargetDto) => {
    await onUpdateTarget(payload);
    await refetch();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteTarget(deleteTarget.id);
    await refetch();
    setDeleteTarget(null);
  };

  const columns: TableColumn<PlaylistTargetDto>[] = [
    {
      field: "targetType",
      header: "Loại",
      width: 130,
      body: (row) =>
        enumData.PLAYLIST_TARGET_TYPE[row.targetType as PlaylistTargetType]?.name || row.targetType,
    },
    {
      field: "targetName",
      header: "Đối tượng",
      width: 220,
      body: (row) => getTargetName(row),
    },
    {
      field: "timeSlot",
      header: "Khung giờ",
      width: 140,
      body: (row) =>
        row.timeSlot
          ? `${formatTime(row.timeSlot.startTime, "HH:mm")} - ${formatTime(row.timeSlot.endTime, "HH:mm")}`
          : "Cả ngày",
    },
    {
      field: "startDate",
      header: "Từ ngày",
      width: 120,
      body: (row) => formatDate(row.startDate),
    },
    {
      field: "endDate",
      header: "Đến ngày",
      width: 120,
      body: (row) => formatDate(row.endDate),
    },
    {
      field: "recurrenceType",
      header: "Lặp lại",
      width: 120,
      body: (row) =>
        enumData.RECURRENCE_TYPE[
          (row.recurrenceType || "NONE") as keyof typeof enumData.RECURRENCE_TYPE
        ]?.name ||
        row.recurrenceType ||
        "—",
    },
    {
      field: "recurrenceDaysOfWeek",
      header: "Thứ",
      width: 180,
      body: (row) =>
        row.recurrenceDaysOfWeek
          ? row.recurrenceDaysOfWeek
              .split(",")
              .map((d) => getDayLabel(d))
              .join(", ")
          : "—",
    },
    {
      field: "priority",
      header: "Ưu tiên",
      width: 90,
      align: "center",
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 120,
      align: "center",
      body: (row) => (
        <StatusTag
          severity={row.isActive ? "success" : "danger"}
          value={row.isActive ? "Đang bật" : "Đã tắt"}
        />
      ),
    },
  ];

  const rowActions: RowAction<PlaylistTargetDto>[] = [
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      onClick: (record) => setEditTarget(record),
    },
    {
      key: "toggle",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Xóa lịch phát",
      severity: "danger",
      onClick: (record) => {
        setDeleteTarget(record);
        confirmRef.current?.show();
      },
    },
  ];

  if (loadingPlaylist) {
    return (
      <BaseView isLoading>
        <div />
      </BaseView>
    );
  }

  if (!playlist) {
    return (
      <BaseView>
        <p className="p-6 text-sm text-muted-foreground">Không tìm thấy playlist</p>
      </BaseView>
    );
  }

  if (playlist.approvalStatus !== enumData.PLAYLIST_STATUS.APPROVED.code) {
    return (
      <BaseView>
        <div className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            Chỉ playlist đã duyệt mới được gán lịch phát.
          </p>
          <Button variant="outline" onClick={() => router.back()}>
            Quay lại
          </Button>
        </div>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <div className="flex items-center gap-3 mb-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-xl font-semibold">Lịch phát: {playlist.name}</h1>
          <p className="text-sm text-muted-foreground">Layout: {playlist.layout?.name || "—"}</p>
        </div>
      </div>

      <TableCustom<PlaylistTargetDto>
        data={targets || []}
        columns={columns}
        loading={loadingTargets}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có lịch phát nào"
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <RowActions
              actions={[CommonActions.create(() => setOpenCreate(true), "Thêm lịch phát")]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <PlaylistTargetSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        playlistId={playlistId!}
        timeSlots={timeSlots}
        targetOptions={targetOptions}
        existingTargets={targets}
        onSubmit={handleCreate}
      />

      {editTarget && (
        <PlaylistTargetSheet
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          playlistId={playlistId!}
          timeSlots={timeSlots}
          targetOptions={targetOptions}
          existingTargets={targets}
          initData={editTarget}
          isEdit
          onSubmit={async (payload) => {
            await handleUpdate({ ...payload, id: editTarget.id });
            setEditTarget(null);
          }}
        />
      )}

      <ActionConfirm
        ref={confirmRef}
        title="Xóa lịch phát"
        message="Bạn có chắc chắn muốn xóa lịch phát này?"
        confirmText="Xóa"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </BaseView>
  );
}
