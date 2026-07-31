import { enumData, type PlaylistTargetType } from "@/common/enums";
import { buildDateIso, formatDate, formatTime } from "@/common/helpers";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import { FormCustom, type FormField, type FormRef } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { CreatePlaylistTargetDto, PlaylistTargetDto } from "@/dto/playlist.dto";
import type { TimeSlotSelectDto } from "@/dto/time-slot.dto";
import { useListPlaylistTargets } from "@/hooks/playlist";
import { useToast } from "@/store/toastStore";
import { useEffect, useMemo, useRef, useState } from "react";

type TargetOption = { id: string; name: string };

export default function PlaylistTargetSheet({
  open,
  onClose,
  playlistId,
  timeSlots,
  targetOptions,
  existingTargets: _existingTargets,
  initData,
  isEdit = false,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  playlistId: string;
  timeSlots: TimeSlotSelectDto[];
  targetOptions: Record<PlaylistTargetType, TargetOption[]>;
  existingTargets?: PlaylistTargetDto[];
  initData?: PlaylistTargetDto;
  isEdit?: boolean;
  onSubmit: (payload: CreatePlaylistTargetDto) => Promise<void>;
}) {
  const { showToast } = useToast();
  const confirmRef = useRef<ActionConfirmRef>(null);
  const formRef = useRef<FormRef>(null);
  const [pendingValues, setPendingValues] = useState<Record<string, any> | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [targetType, setTargetType] = useState<PlaylistTargetType>(
    initData?.targetType || "DEVICE",
  );
  const [targetRefId, setTargetRefId] = useState(
    initData?.deviceId || initData?.branchId || initData?.deviceGroupId || "",
  );

  const { data: targetGlobalSchedules } = useListPlaylistTargets(
    targetRefId
      ? {
          deviceId: targetType === "DEVICE" ? targetRefId : undefined,
          branchId: targetType === "BRANCH" ? targetRefId : undefined,
          deviceGroupId: targetType === "DEVICE_GROUP" ? targetRefId : undefined,
        }
      : null,
  );

  const suggestedPriority = useMemo(() => {
    if (initData) return initData.priority;
    const priorities = (targetGlobalSchedules || []).map((t) => t.priority || 0);
    const maxVal = priorities.length > 0 ? Math.max(...priorities) : 0;
    return maxVal + 1;
  }, [initData, targetGlobalSchedules]);

  const lastSetDeviceRef = useRef("");

  useEffect(() => {
    if (
      !isEdit &&
      suggestedPriority !== undefined &&
      targetRefId &&
      lastSetDeviceRef.current !== targetRefId
    ) {
      formRef.current?.setFieldsValue({ priority: suggestedPriority });
      lastSetDeviceRef.current = targetRefId;
    }
  }, [suggestedPriority, isEdit, targetRefId]);

  const handleValuesChange = (allValues: Record<string, any>) => {
    const nextTargetRefId = allValues.targetRefId || "";
    const nextTargetType = allValues.targetType || "DEVICE";
    if (nextTargetRefId !== targetRefId) {
      setTargetRefId(nextTargetRefId);
    }
    if (nextTargetType !== targetType) {
      setTargetType(nextTargetType);
    }
  };

  const initialValues = useMemo(() => {
    if (!initData) {
      return {
        targetType: enumData.PLAYLIST_TARGET_TYPE.DEVICE.code,
        recurrenceType: enumData.RECURRENCE_TYPE.NONE.code,
        recurrenceInterval: 1,
        recurrenceEndDate: "",
        priority: 1,
        isActive: true,
      };
    }

    return {
      targetType: initData.targetType,
      targetRefId: initData.deviceId || initData.branchId || initData.deviceGroupId || "",
      timeSlotId: initData.timeSlotId || "",
      startDate: formatDate(initData.startDate, "YYYY-MM-DD"),
      endDate: formatDate(initData.endDate, "YYYY-MM-DD"),
      recurrenceType: initData.recurrenceType || enumData.RECURRENCE_TYPE.NONE.code,
      recurrenceInterval: initData.recurrenceInterval || 1,
      recurrenceDaysOfWeek: initData.recurrenceDaysOfWeek
        ? initData.recurrenceDaysOfWeek.split(",")
        : [],
      recurrenceEndDate: initData.recurrenceEndDate
        ? formatDate(initData.recurrenceEndDate, "YYYY-MM-DD")
        : "",
      priority: initData.priority,
      isActive: initData.isActive,
      eventName: initData.eventName || "",
    };
  }, [initData]);

  const formFields = useMemo((): FormField[] => {
    const refOptions = (targetOptions[targetType] || []).map((o) => ({
      id: o.id,
      name: o.name,
      value: o.id,
    }));

    return [
      {
        name: "targetType",
        label: "Loại đối tượng",
        type: "select",
        required: true,
        options: Object.values(enumData.PLAYLIST_TARGET_TYPE).map((t) => ({
          id: t.code,
          name: t.name,
          value: t.code,
        })),
        onChange: (val: string) => setTargetType(val as PlaylistTargetType),
      },
      {
        name: "targetRefId",
        label: "Chọn đối tượng",
        type: "select",
        required: true,
        options: refOptions,
        onChange: (val: string) => setTargetRefId(val),
      },
      {
        name: "startDate",
        label: "Từ ngày",
        type: "datePicker",
        required: true,
        dateFormat: "YYYY-MM-DD",
      },
      {
        name: "endDate",
        label: "Đến ngày",
        type: "datePicker",
        required: true,
        dateFormat: "YYYY-MM-DD",
      },
      {
        name: "timeSlotId",
        label: "Khung giờ phát",
        type: "select",
        placeholder: "Cả ngày (không chọn)",
        options: [
          { id: "", name: "Cả ngày", value: "" },
          ...timeSlots.map((ts) => ({
            id: ts.id,
            name: `${ts.name} (${formatTime(ts.startTime)}-${formatTime(ts.endTime)})`,
            value: ts.id,
          })),
        ],
      },
      {
        name: "recurrenceType",
        label: "Kiểu lặp",
        type: "select",
        required: true,
        options: Object.values(enumData.RECURRENCE_TYPE).map((r) => ({
          id: r.code,
          name: r.name,
          value: r.code,
        })),
      },
      {
        name: "recurrenceDaysOfWeek",
        label: "Các thứ trong tuần",
        type: "multiselect",
        options: enumData.DAYS_OF_WEEK.map((d) => ({
          id: d.key,
          name: d.label,
          value: d.key,
        })),
      },
      {
        name: "recurrenceInterval",
        label: "Khoảng lặp (tuần/tháng/ngày)",
        type: "number",
        min: 1,
        placeholder: "Ví dụ: 1",
      },
      {
        name: "recurrenceEndDate",
        label: "Ngày kết thúc lặp lại",
        type: "datePicker",
        placeholder: "Không bắt buộc",
      },
      {
        name: "priority",
        label: "Độ ưu tiên (số nhỏ = ưu tiên cao hơn)",
        type: "number",
        min: 1,
        max: 100,
      },
      {
        name: "eventName",
        label: "Tên sự kiện",
        type: "input",
        placeholder: "Tuỳ chọn",
      },
    ];
  }, [targetType, targetOptions, timeSlots]);

  const savePlaylistTarget = async (values: Record<string, any>) => {
    setLoading(true);
    try {
      const payload: CreatePlaylistTargetDto = {
        playlistId,
        targetType: values.targetType,
        timeSlotId: values.timeSlotId || undefined,
        startDate: buildDateIso(values.startDate),
        endDate: buildDateIso(values.endDate, true),
        recurrenceType: values.recurrenceType,
        recurrenceInterval: values.recurrenceInterval
          ? Number(values.recurrenceInterval)
          : undefined,
        recurrenceDaysOfWeek: Array.isArray(values.recurrenceDaysOfWeek)
          ? values.recurrenceDaysOfWeek.join(",")
          : values.recurrenceDaysOfWeek,
        recurrenceEndDate: values.recurrenceEndDate
          ? buildDateIso(values.recurrenceEndDate, true)
          : undefined,
        priority: Number(values.priority) || 1,
        eventName: values.eventName || undefined,
      };

      if (values.targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE.code)
        payload.deviceId = values.targetRefId;
      if (values.targetType === enumData.PLAYLIST_TARGET_TYPE.BRANCH.code)
        payload.branchId = values.targetRefId;
      if (values.targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE_GROUP.code)
        payload.deviceGroupId = values.targetRefId;

      await onSubmit(payload);
      onClose();
    } catch (err) {
      showToast({
        type: "error",
        title: "Lỗi",
        message: err instanceof Error ? err.message : "Không thể lưu lịch phát",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: Record<string, any>) => {
    if (
      values.recurrenceType === enumData.RECURRENCE_TYPE.WEEKLY.code &&
      (!Array.isArray(values.recurrenceDaysOfWeek) || values.recurrenceDaysOfWeek.length === 0)
    ) {
      throw new Error("Vui lòng chọn ít nhất một ngày trong tuần");
    }

    const priority = Number(values.priority) || 1;

    const conflictingTarget = (targetGlobalSchedules || []).find((t) => {
      if (t.priority !== priority) return false;
      if (isEdit && t.id === initData?.id) return false;
      return true;
    });

    if (conflictingTarget) {
      const targetName =
        conflictingTarget.device?.name ||
        conflictingTarget.branch?.name ||
        conflictingTarget.deviceGroup?.name ||
        "đối tượng";
      const playlistName = conflictingTarget.playlist?.name || "playlist khác";

      const confirmText =
        conflictingTarget.playlistId === playlistId
          ? `Đối tượng "${targetName}" trong playlist này đã có độ ưu tiên là ${priority}. Nếu tiếp tục, hệ thống sẽ chèn và đẩy lịch phát trùng xuống độ ưu tiên ${priority + 1}. Bạn có chắc muốn tiếp tục?`
          : `Đối tượng "${targetName}" ở playlist "${playlistName}" đã có độ ưu tiên là ${priority}. Nếu tiếp tục, hệ thống sẽ chèn và đẩy lịch phát của playlist "${playlistName}" xuống độ ưu tiên ${priority + 1}. Bạn có chắc muốn tiếp tục?`;

      setPendingValues(values);
      setConfirmMessage(confirmText);
      confirmRef.current?.show();
      return;
    }

    await savePlaylistTarget(values);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent
          side="right"
          className="w-full sm:min-w-2xl p-0 flex flex-col h-full overflow-hidden"
        >
          <SheetHeader className="p-6 border-b border-border shrink-0">
            <SheetTitle className="text-lg font-bold">
              {isEdit ? "Chỉnh sửa lịch phát" : "Thêm lịch phát"}
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-6">
            <FormCustom
              ref={formRef}
              key={`${targetType}-${initData?.id || "new"}`}
              fields={formFields}
              initialValues={initialValues}
              loading={loading}
              onChangeValue={handleValuesChange}
              onSubmit={handleSubmit}
              onCancel={onClose}
              submitText="Lưu"
              cancelText="Hủy"
              gap="16px"
              gridColumns={2}
            />
          </div>
        </SheetContent>
      </Sheet>

      <ActionConfirm
        ref={confirmRef}
        type="warning"
        title="Trùng lặp độ ưu tiên"
        message={confirmMessage}
        confirmText="Đồng ý"
        cancelText="Hủy"
        onConfirm={async () => {
          if (pendingValues) {
            await savePlaylistTarget(pendingValues);
            setPendingValues(null);
          }
        }}
        onCancel={() => setPendingValues(null)}
      />
    </>
  );
}
