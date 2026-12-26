import { targetName } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { MediaCell } from "@/components/media/MediaThumb";
import { targetTypes } from "@/components/schedule/targetTypes";
import { targetRefId } from "@/components/schedule/useTargetFields";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import type { EmergencyBroadcastDto, FilterEmergencyBroadcastDto } from "@/dto";
import {
  useDeleteEmergencyBroadcast,
  usePaginationEmergencyBroadcast,
  useToggleEmergencyBroadcastStatus,
} from "@/hooks/emergency-broadcast";
import { useTargetDeviceCount } from "@/hooks/overview";
import { useTableList } from "@/hooks/table-list";
import { useNow } from "@/hooks/useNow";
import dayjs from "dayjs";
import { Pencil, Siren, Square, Trash2 } from "lucide-react";
import { useState } from "react";
import EmergencyForm from "./EmergencyForm";
import { emergencyState, emergencyStates, periodText } from "./emergencyState";

const contentOf = (row: EmergencyBroadcastDto) => row.message || row.media?.name || "Phát khẩn cấp";

export default function EmergencyManagerPage() {
  const confirm = useConfirm();
  const now = useNow();
  // Máy chủ đánh dấu isDeleted khi tắt, lọc đi thì lần đã dừng biến mất và không bật lại được
  const list = useTableList<FilterEmergencyBroadcastDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationEmergencyBroadcast(list.params);
  // Lấy riêng để dải cảnh báo không phụ thuộc bộ lọc và trang đang xem
  const { data: active } = usePaginationEmergencyBroadcast({
    skip: 0,
    take: 50,
    where: { isActive: true, isDeleted: false },
  });
  const { onToggleStatus } = useToggleEmergencyBroadcastStatus();
  const { onDelete } = useDeleteEmergencyBroadcast();
  const countDevices = useTargetDeviceCount();
  const [form, setForm] = useState<{ item?: EmergencyBroadcastDto } | null>(null);

  const playing = active.filter((item) => emergencyState(item, now) === "playing");

  const stop = (row: EmergencyBroadcastDto) =>
    confirm({
      title: "Dừng phát khẩn cấp?",
      message: `Các màn hình thuộc ${targetName(row)} sẽ quay lại lịch phát bình thường.`,
      confirmText: "Dừng phát",
      destructive: true,
      onConfirm: () => onToggleStatus({ id: row.id, isActive: false }),
    });

  const remove = (row: EmergencyBroadcastDto) =>
    confirm({
      title: "Xoá lần phát khẩn cấp này?",
      message: contentOf(row),
      confirmText: "Xoá",
      destructive: true,
      onConfirm: () => onDelete(row.id),
    });

  const filterFields: FilterField[] = [
    {
      key: "targetType",
      label: "Phạm vi",
      type: "select",
      options: Object.entries(targetTypes).map(([value, t]) => ({ value, label: t.label })),
    },
    { key: "effectiveDate", label: "Ngày bắt đầu", type: "dateRange" },
    {
      key: "isActive",
      label: "Kích hoạt",
      type: "select",
      options: [
        { value: true, label: "Đang bật" },
        { value: false, label: "Đã tắt" },
      ],
    },
    { key: "search", label: "Nội dung", type: "search", placeholder: "Tìm nội dung cảnh báo" },
  ];

  const columns: TableColumn<EmergencyBroadcastDto>[] = [
    {
      field: "message",
      header: "Nội dung cảnh báo",
      width: 320,
      body: (row) => <MediaCell media={{ ...row.media, name: contentOf(row) }} />,
    },
    {
      field: "targetType",
      header: "Phạm vi",
      width: 180,
      body: (row) => {
        const { icon: Icon } = targetTypes[row.targetType];
        return (
          <span className="flex items-center gap-2">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{targetName(row)}</span>
          </span>
        );
      },
    },
    {
      field: "startsAt",
      header: "Hiệu lực",
      width: 210,
      body: (row) => periodText(row.startsAt, row.expiresAt),
    },
    {
      field: "state",
      header: "Trạng thái",
      width: 110,
      body: (row) => {
        const { name, tone } = emergencyStates[emergencyState(row, now)];
        return <StatusTag tone={tone} value={name} />;
      },
    },
    {
      field: "isActive",
      header: "Kích hoạt",
      width: 90,
      body: (row) => (
        <ActiveSwitch
          active={row.isActive}
          name="phát khẩn cấp"
          offMessage="Các màn hình đang phát sẽ quay lại lịch phát bình thường."
          onToggle={() => onToggleStatus({ id: row.id, isActive: !row.isActive })}
        />
      ),
    },
  ];

  const addButton = (
    <Button variant="destructive" onClick={() => setForm({})}>
      <Siren />
      Phát khẩn cấp
    </Button>
  );

  return (
    <BaseView actions={addButton}>
      {playing.map((item) => (
        <div
          key={item.id}
          role="status"
          className="flex flex-wrap items-center gap-3 border-b border-border bg-bad-soft px-5 py-3"
        >
          <Siren className="size-5 shrink-0 text-bad" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-bad">
              Đang phát khẩn cấp trên {countDevices(item.targetType, targetRefId(item))} màn hình
            </p>
            <p className="truncate">
              {contentOf(item).replace(/[.\s]+$/, "")}. Tự kết thúc lúc{" "}
              {dayjs(item.expiresAt).format(
                dayjs(item.expiresAt).isSame(now, "day") ? "HH:mm" : "HH:mm, DD/MM",
              )}
              .
            </p>
          </div>
          <Button variant="destructive" onClick={() => stop(item)}>
            <Square />
            Dừng phát ngay
          </Button>
        </div>
      ))}
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="emergency"
        unit="lần phát khẩn cấp"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setForm({ item: row })}
        rowActions={[
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => setForm({ item: row }),
          },
          { key: "delete", label: "Xoá", icon: Trash2, destructive: true, onClick: remove },
        ]}
        empty={{
          icon: Siren,
          description: "Khi cần báo gấp, nội dung này thay thế mọi lịch đang phát.",
          action: addButton,
        }}
      />
      {form && <EmergencyForm item={form.item} onClose={() => setForm(null)} />}
    </BaseView>
  );
}
