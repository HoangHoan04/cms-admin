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
import { TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

  useEffect(() => {
    if (open) {
      setTargetType((initData?.targetType as PlaylistTargetType) || "DEVICE");
    }
  }, [open, initData]);

  const { data: mediaList, isLoading: loadingMedia } = useSelectBoxMedia();
  const { data: deviceList, isLoading: loadingDevices } = useSelectBoxDevice();
  const { data: branchList, isLoading: loadingBranches } = useSelectBoxBranch();
  const { data: groupList, isLoading: loadingGroups } = useSelectBoxDeviceGroup();

  const targetRefOptions = useMemo(() => {
    if (targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE.code) {
      return (deviceList || []).map((d: any) => ({
        id: d.id,
        name: d.name,
        value: d.id,
      }));
    }
    if (targetType === enumData.PLAYLIST_TARGET_TYPE.BRANCH.code) {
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
    if (!initData) return undefined;
    return {
      ...initData,
      targetRefId: initData.deviceId || initData.branchId || initData.deviceGroupId,
    };
  }, [initData]);

  const formFields = useMemo((): FormField[] => {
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
        col: 24,
      },
      {
        name: "targetType",
        label: "Phạm vi áp dụng",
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
        col: 24,
      },
      {
        name: "targetRefId",
        label:
          targetType === enumData.PLAYLIST_TARGET_TYPE.DEVICE.code
            ? "Chọn thiết bị"
            : targetType === enumData.PLAYLIST_TARGET_TYPE.BRANCH.code
              ? "Chọn chi nhánh"
              : "Chọn nhóm thiết bị",
        type: "select",
        required: true,
        showSearch: true,
        loading: loadingDevices || loadingBranches || loadingGroups,
        options: targetRefOptions,
        placeholder: "Chọn đối tượng nhận thông báo khẩn cấp",
        col: 24,
      },
      {
        name: "startsAt",
        label: "Thời điểm bắt đầu",
        type: "dateTimePicker",
        required: true,
        col: 24,
      },
      {
        name: "expiresAt",
        label: "Thời điểm kết thúc",
        type: "dateTimePicker",
        required: true,
        col: 24,
      },
      {
        name: "message",
        label: "Nội dung cảnh báo chạy chữ (tùy chọn)",
        type: "textarea",
        placeholder: "Nhập vào nội dung cảnh báo chữ chạy",
        col: 24,
      },
      {
        name: "isActive",
        label: "Kích hoạt ngay sau khi tạo",
        type: "switch",
        defaultValue: true,
        col: 24,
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
    if (isEdit && initData) {
      await onUpdate({
        id: initData.id,
        ...values,
      } as UpdateEmergencyBroadcastDto);
    } else {
      await onCreate({
        ...values,
      } as CreateEmergencyBroadcastDto);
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
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
