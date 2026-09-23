import { enumData, type PlaylistTargetType } from "@/common/enums";
import { formatTime } from "@/common/helpers";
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
    initData?.targetType || (enumData.PLAYLIST_TARGET_TYPE.DEVICE.code as PlaylistTargetType),
  );
  const [targetRefId, setTargetRefId] = useState(
    initData?.deviceId || initData?.branchId || initData?.deviceGroupId || "",
  );

  const { data: targetGlobalSchedules } = useListPlaylistTargets(
    targetRefId
      ? {
          deviceId:
            targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE.code ? targetRefId : undefined,
          branchId:
            targetType === enumData.PLAYLIST_TARGET_TYPE.BRANCH.code ? targetRefId : undefined,
          deviceGroupId:
            targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE_GROUP.code
              ? targetRefId
              : undefined,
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
    const nextTargetType =
      (allValues.targetType || enumData.PLAYLIST_TARGET_TYPE.DEVICE.code) as PlaylistTargetType;
    if (nextTargetRefId !== targetRefId) {
      setTargetRefId(nextTargetRefId);
    }
    if (nextTargetType !== targetType) {
      setTargetType(nextTargetType);
    }
  };

  useEffect(() => {
    if (open) {
      setTargetType(
        initData?.targetType || (enumData.PLAYLIST_TARGET_TYPE.DEVICE.code as PlaylistTargetType),
      );
      setTargetRefId(
        initData?.deviceId || initData?.branchId || initData?.deviceGroupId || "",
      );
    }
  }, [open, initData]);

  const initialValues = useMemo(() => {
    if (!initData) return undefined;

    return {
      ...initData,
      targetRefId: initData.deviceId || initData.branchId || initData.deviceGroupId,
      recurrenceDaysOfWeek: initData.recurrenceDaysOfWeek
        ? initData.recurrenceDaysOfWeek.split(",")
        : [],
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
        defaultValue: enumData.PLAYLIST_TARGET_TYPE.DEVICE.code,
        options: Object.values(enumData.PLAYLIST_TARGET_TYPE).map((t) => ({
          id: t.code,
          name: t.name,
          value: t.code,
        })),
        onChange: (val: string, form?: any) => {
          setTargetType(val as PlaylistTargetType);
          form?.setFieldsValue?.({ targetRefId: undefined });
        },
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
        defaultValue: enumData.RECURRENCE_TYPE.NONE.code,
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
        defaultValue: 1,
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
        defaultValue: 1,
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
      await onSubmit({
        playlistId,
        ...values,
      } as CreatePlaylistTargetDto);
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
