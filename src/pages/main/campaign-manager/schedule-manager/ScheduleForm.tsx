import { enumData } from "@/common/enums";
import { formatTime, slotRanges, targetName } from "@/common/helpers";
import { toOptions } from "@/components/common/OptionList";
import { FormCustom, type FormField, type FormValues } from "@/components/layout/FormCustom";
import { DayTrack } from "@/components/schedule/DayTrack";
import { HourScale } from "@/components/schedule/HourScale";
import { targetRefId, useTargetFields } from "@/components/schedule/useTargetFields";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type {
  CreatePlaylistTargetDto,
  PlaylistSelectDto,
  PlaylistTargetDto,
  TimeSlotSelectDto,
} from "@/dto";
import { useAllPlaylistTargets } from "@/hooks/overview";
import {
  useCreatePlaylistTarget,
  useSelectBoxPlaylist,
  useUpdatePlaylistTarget,
} from "@/hooks/playlist";
import { useSelectBoxTimeSlot } from "@/hooks/time-slot";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { TriangleAlert } from "lucide-react";

const { NONE, DAILY, WEEKLY, MONTHLY, ALWAYS } = enumData.RECURRENCE_TYPE;
const recurrenceOptions = [
  // Máy chủ xử lý NONE, DAILY và ALWAYS như nhau: phát mỗi ngày trong thời hạn
  { value: NONE.code, label: "Mỗi ngày" },
  { value: WEEKLY.code, label: "Theo thứ trong tuần" },
  { value: MONTHLY.code, label: "Ngày bắt đầu của mỗi tháng" },
];
const MAX_PRIORITY = 100;
const toDay = (value: string) => dayjs(value).format("YYYY-MM-DD");

/** Thêm hoặc sửa một lịch. Không truyền `playlist` thì người dùng tự chọn danh sách phát. */
export default function ScheduleForm({
  playlist,
  target,
  onClose,
}: {
  playlist?: Pick<PlaylistSelectDto, "id" | "name">;
  target?: PlaylistTargetDto;
  onClose: () => void;
}) {
  const { data: playlists } = useSelectBoxPlaylist();
  const { data: timeSlots } = useSelectBoxTimeSlot();
  const { data: targets } = useAllPlaylistTargets();
  const { onCreateTarget, isLoading: creating } = useCreatePlaylistTarget();
  const { onUpdateTarget, isLoading: updating } = useUpdatePlaylistTarget();

  /** Các lịch khác của cùng nơi phát */
  const siblings = (values: FormValues) =>
    values.targetRefId
      ? targets.filter((t) => t.id !== target?.id && targetRefId(t) === values.targetRefId)
      : [];

  const targetFields = useTargetFields({
    typeLabel: "Phát tới",
    exclude: ["ALL"],
    onRefChange: (values) => ({
      priority: Math.min(MAX_PRIORITY, Math.max(0, ...siblings(values).map((t) => t.priority)) + 1),
    }),
  });

  const fields = (values: FormValues): FormField[] => {
    const list: FormField[] = [];
    if (!playlist) {
      list.push({
        name: "playlistId",
        label: "Danh sách phát",
        type: "select",
        required: true,
        clearable: false,
        options: toOptions(playlists?.filter((p) => p.approvalStatus === "APPROVED")),
        hint: "Chỉ hiện danh sách phát đã duyệt.",
      });
    }
    list.push(
      ...targetFields(values),
      { name: "startDate", label: "Từ ngày", type: "date", required: true, half: true },
      {
        name: "endDate",
        label: "Đến ngày",
        type: "date",
        required: true,
        half: true,
        disabledDate: (d) => !!values.startDate && dayjs(d).isBefore(values.startDate, "day"),
        validate: (value) =>
          values.startDate && dayjs(value as string).isBefore(values.startDate, "day")
            ? "Phải từ ngày bắt đầu trở đi"
            : undefined,
      },
      {
        name: "timeSlotId",
        label: "Khung giờ",
        type: "select",
        placeholder: "Cả ngày",
        options: timeSlots.map((s) => ({
          value: s.id,
          label: `${s.name}, ${formatTime(s.startTime)} đến ${formatTime(s.endTime)}`,
        })),
      },
      {
        name: "slotTrack",
        label: "Trong ngày",
        type: "custom",
        render: () => <SlotTrack slot={timeSlots.find((s) => s.id === values.timeSlotId)} />,
      },
      {
        name: "recurrenceType",
        label: "Lặp lại",
        type: "select",
        required: true,
        clearable: false,
        half: values.recurrenceType === MONTHLY.code,
        options: recurrenceOptions,
      },
    );
    if (values.recurrenceType === MONTHLY.code) {
      list.push({
        name: "recurrenceInterval",
        label: "Cách mấy tháng",
        type: "number",
        required: true,
        half: true,
        min: 1,
        max: 12,
      });
    }
    if (values.recurrenceType === WEEKLY.code) {
      list.push({
        name: "recurrenceDaysOfWeek",
        label: "Các thứ trong tuần",
        type: "custom",
        required: true,
        render: ({ value, onChange }) => (
          <WeekDays value={(value as string[] | undefined) ?? []} onChange={onChange} />
        ),
      });
    }
    list.push(
      {
        name: "priority",
        label: "Độ ưu tiên",
        type: "number",
        required: true,
        half: true,
        min: 1,
        max: MAX_PRIORITY,
        hint: "Số nhỏ được phát trước.",
      },
      {
        name: "eventName",
        label: "Tên sự kiện",
        type: "input",
        half: true,
        maxLength: 200,
        placeholder: "Không bắt buộc",
      },
    );
    return list;
  };

  const submit = async (values: FormValues) => {
    const weekly = values.recurrenceType === WEEKLY.code;
    const monthly = values.recurrenceType === MONTHLY.code;
    const body = {
      playlistId: playlist?.id ?? values.playlistId,
      targetType: values.targetType,
      targetRefId: values.targetRefId,
      startDate: toDay(values.startDate),
      endDate: toDay(values.endDate),
      timeSlotId: values.timeSlotId || null,
      recurrenceType: values.recurrenceType,
      recurrenceDaysOfWeek: weekly ? values.recurrenceDaysOfWeek : undefined,
      recurrenceInterval: monthly ? values.recurrenceInterval : 1,
      priority: values.priority,
      eventName: values.eventName?.trim() ?? "",
    } as CreatePlaylistTargetDto;

    if (target) await onUpdateTarget({ ...body, id: target.id });
    else await onCreateTarget(body);
    onClose();
  };

  const title = target
    ? `Sửa lịch của ${playlist?.name ?? "danh sách phát"}`
    : playlist
      ? `Thêm lịch cho ${playlist.name}`
      : "Đặt lịch phát";

  return (
    <Sheet open onOpenChange={(next) => !next && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="truncate">{title}</SheetTitle>
        </SheetHeader>
        <FormCustom
          fields={fields}
          initialValues={initialValues(target)}
          saving={creating || updating}
          submitText="Lưu lịch"
          onSubmit={submit}
          onCancel={onClose}
        >
          {(values) => (
            <PriorityWarning
              conflict={siblings(values).find((t) => t.priority === values.priority)}
            />
          )}
        </FormCustom>
      </SheetContent>
    </Sheet>
  );
}

const initialValues = (target?: PlaylistTargetDto): FormValues => {
  if (!target) {
    return {
      targetType: "BRANCH",
      startDate: dayjs().format("YYYY-MM-DD"),
      endDate: dayjs().add(3, "month").format("YYYY-MM-DD"),
      recurrenceType: NONE.code,
      recurrenceInterval: 1,
      priority: 1,
    };
  }
  const daily = [undefined, "", DAILY.code, ALWAYS.code].includes(target.recurrenceType);
  return {
    targetType: target.targetType,
    targetRefId: targetRefId(target),
    startDate: target.startDate,
    endDate: target.endDate,
    timeSlotId: target.timeSlotId ?? undefined,
    recurrenceType: daily ? NONE.code : target.recurrenceType,
    recurrenceDaysOfWeek: target.recurrenceDaysOfWeek?.split(",").filter(Boolean) ?? [],
    recurrenceInterval: target.recurrenceInterval || 1,
    priority: target.priority,
    eventName: target.eventName ?? "",
  };
};

function SlotTrack({ slot }: { slot?: TimeSlotSelectDto }) {
  return (
    <HourScale>
      <DayTrack
        size="sm"
        blocks={slotRanges(slot).map(([start, end]) => ({
          key: String(start),
          label: slot?.name ?? "Cả ngày",
          start,
          end,
          tone: slot ? "now" : "later",
        }))}
      />
    </HourScale>
  );
}

function WeekDays({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  // Luôn giữ thứ tự T2 đến CN dù bấm theo thứ tự nào
  const toggle = (key: string) =>
    onChange(
      enumData.DAYS_OF_WEEK.map((d) => d.key).filter((k) =>
        k === key ? !value.includes(k) : value.includes(k),
      ),
    );
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {enumData.DAYS_OF_WEEK.map((d) => {
        const on = value.includes(d.key);
        return (
          <button
            key={d.key}
            type="button"
            aria-label={d.label}
            aria-pressed={on}
            onClick={() => toggle(d.key)}
            className={cn(
              "h-9 rounded-md border font-medium",
              on
                ? "border-primary bg-brand-soft text-brand-ink"
                : "border-line-strong hover:bg-muted",
            )}
          >
            {d.key}
          </button>
        );
      })}
    </div>
  );
}

function PriorityWarning({ conflict }: { conflict?: PlaylistTargetDto }) {
  if (!conflict) return null;
  return (
    <p className="flex gap-2 rounded-lg bg-warn-soft px-3 py-2.5 text-warn">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      <span>
        Ưu tiên {conflict.priority} của {targetName(conflict)} đang thuộc về lịch{" "}
        {conflict.playlist?.name ?? "khác"}. Nếu lưu, lịch đó được chuyển xuống ưu tiên{" "}
        {conflict.priority + 1}.
      </span>
    </p>
  );
}
