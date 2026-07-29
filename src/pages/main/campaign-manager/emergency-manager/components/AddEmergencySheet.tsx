import { enumData, type PlaylistTargetType } from "@/common/enums";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type {
  CreateEmergencyBroadcastDto,
  EmergencyBroadcastDto,
  UpdateEmergencyBroadcastDto,
} from "@/dto/emergency-broadcast.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxDevice } from "@/hooks/device";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import {
  useCreateEmergencyBroadcast,
  useUpdateEmergencyBroadcast,
} from "@/hooks/emergency-broadcast";
import { useSelectBoxMedia } from "@/hooks/media";
import dayjs from "dayjs";
import { TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";

export default function AddEmergencySheet({
  open,
  onClose,
  initData,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  initData?: EmergencyBroadcastDto;
  onSuccess?: () => void;
}) {
  const isEdit = !!initData;

  const { onCreate, isLoading: isCreating } = useCreateEmergencyBroadcast();
  const { onUpdate, isLoading: isUpdating } = useUpdateEmergencyBroadcast();

  const [targetType, setTargetType] = useState<PlaylistTargetType>(
    (initData?.targetType as PlaylistTargetType) || "DEVICE",
  );

  const { data: mediaList, isLoading: loadingMedia } = useSelectBoxMedia();

  const { data: deviceList, isLoading: loadingDevices } = useSelectBoxDevice();

  const { data: branchList, isLoading: loadingBranches } = useSelectBoxBranch();

  const { data: groupList, isLoading: loadingGroups } = useSelectBoxDeviceGroup();

  const targetRefOptions = useMemo(() => {
    if (targetType === "DEVICE") {
      return (deviceList || []).map((d: any) => ({
        id: d.id,
        name: d.name,
        value: d.id,
      }));
    }
    if (targetType === "BRANCH") {
      return (branchList || []).map((b: any) => ({
        id: b.id,
        name: b.name,
        value: b.id,
      }));
    }
    return (groupList || []).map((g: any) => ({
      id: g.id,
      name: g.name,
      value: g.id,
    }));
  }, [targetType, deviceList, branchList, groupList]);

  const initialValues = useMemo(() => {
    if (!initData) {
      return {
        targetType: "DEVICE",
        isActive: true,
      };
    }
    return {
      mediaId: initData.mediaId,
      targetType: initData.targetType,
      targetRefId: initData.deviceId || initData.branchId || initData.deviceGroupId || "",
      message: initData.message || "",
      startsAt: dayjs(initData.startsAt).format("YYYY-MM-DDTHH:mm"),
      expiresAt: dayjs(initData.expiresAt).format("YYYY-MM-DDTHH:mm"),
      isActive: initData.isActive,
    };
  }, [initData]);

  const formFields = useMemo((): FormField[] => {
    const isLoadingRef = loadingDevices || loadingBranches || loadingGroups;

    return [
      {
        name: "mediaId",
        label: "Media khẩn cấp (ảnh / video)",
        type: "select",
        required: true,
        showSearch: true,
        loading: loadingMedia,
        options: (mediaList || []).map((m) => ({
          id: m.id,
          name: m.name,
          value: m.id,
        })),
        placeholder: "Chọn file media hiển thị trong tình huống khẩn cấp",
        gridColumn: "span 2",
      },
      {
        name: "targetType",
        label: "Phạm vi áp dụng",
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
        label:
          targetType === "DEVICE"
            ? "Chọn thiết bị"
            : targetType === "BRANCH"
              ? "Chọn chi nhánh"
              : "Chọn nhóm thiết bị",
        type: "select",
        required: true,
        showSearch: true,
        loading: isLoadingRef,
        options: targetRefOptions,
        placeholder: "Chọn đối tượng nhận thông báo khẩn cấp",
      },
      {
        name: "startsAt",
        label: "Thời điểm bắt đầu",
        type: "dateTimePicker",
        required: true,
        gridColumn: "span 2",
      },
      {
        name: "expiresAt",
        label: "Thời điểm kết thúc",
        type: "dateTimePicker",
        required: true,
        gridColumn: "span 2",
      },
      {
        name: "message",
        label: "Nội dung cảnh báo chạy chữ (tùy chọn)",
        type: "textarea",
        placeholder: "Ví dụ: CHÁY RỪNG — DI TẢN KHẨN CẤP. Liên hệ 114 để biết thêm thông tin.",
        gridColumn: "span 2",
      },
      {
        name: "isActive",
        label: "Kích hoạt ngay sau khi tạo",
        type: "switch",
      },
    ];
  }, [
    targetType,
    mediaList,
    targetRefOptions,
    loadingMedia,
    loadingDevices,
    loadingBranches,
    loadingGroups,
  ]);

  const handleSubmit = async (values: Record<string, any>) => {
    const targetRefId = values.targetRefId as string;
    const deviceId =
      targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE.code ? targetRefId : undefined;
    const branchId =
      targetType === enumData.PLAYLIST_TARGET_TYPE.BRANCH.code ? targetRefId : undefined;
    const deviceGroupId =
      targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE_GROUP.code ? targetRefId : undefined;

    const startsAt = values.startsAt ? dayjs(values.startsAt).toISOString() : undefined;
    const expiresAt = values.expiresAt ? dayjs(values.expiresAt).toISOString() : undefined;

    if (isEdit && initData) {
      const payload: UpdateEmergencyBroadcastDto = {
        id: initData.id,
        mediaId: values.mediaId,
        targetType: values.targetType,
        deviceId,
        branchId,
        deviceGroupId,
        message: values.message || undefined,
        startsAt,
        expiresAt,
        isActive: values.isActive,
      };
      await onUpdate(payload);
    } else {
      const payload: CreateEmergencyBroadcastDto = {
        mediaId: values.mediaId,
        targetType: values.targetType,
        deviceId,
        branchId,
        deviceGroupId,
        message: values.message || undefined,
        startsAt,
        expiresAt,
        isActive: values.isActive ?? true,
      };
      await onCreate(payload);
    }

    onSuccess?.();
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:min-w-xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold flex items-center gap-2">
            <span className="text-red-500">
              <TriangleAlert />
            </span>
            {isEdit ? "Chỉnh sửa phát khẩn cấp" : "Tạo phát khẩn cấp"}
          </SheetTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Thông báo sẽ được đẩy đến thiết bị và phát ngay lập tức khi kích hoạt.
          </p>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6">
          <FormCustom
            fields={formFields}
            initialValues={initialValues}
            loading={isCreating || isUpdating}
            onSubmit={handleSubmit}
            onCancel={onClose}
            submitText={isEdit ? "Lưu thay đổi" : "Tạo & Phát khẩn cấp"}
            cancelText="Hủy"
            gap="20px"
            gridColumns={2}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
