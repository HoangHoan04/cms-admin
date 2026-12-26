import type { PlaylistTargetType } from "@/common/enums";
import type { Option } from "@/components/common/OptionList";
import { toOptions } from "@/components/common/OptionList";
import type { FormField, FormValues } from "@/components/layout/FormCustom";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import { useAllDevices } from "@/hooks/overview";
import { targetTypes } from "./targetTypes";

const typeOptions = (Object.keys(targetTypes) as PlaylistTargetType[]).map((value) => {
  const { label, icon: Icon } = targetTypes[value];
  return { value, label, icon: <Icon /> };
});

/** Hai ô chọn nơi phát dùng chung cho lịch phát và phát khẩn cấp */
export const useTargetFields = ({
  typeLabel,
  exclude = [],
  onRefChange,
}: {
  typeLabel: string;
  exclude?: PlaylistTargetType[];
  onRefChange?: (values: FormValues) => FormValues;
}) => {
  const { data: branches } = useSelectBoxBranch();
  const { data: groups } = useSelectBoxDeviceGroup();
  const { data: devices } = useAllDevices();

  const refOptions: Record<PlaylistTargetType, Option[]> = {
    ALL: [],
    BRANCH: toOptions(branches),
    DEVICE_GROUP: toOptions(groups),
    DEVICE: devices.map((d) => ({
      value: d.id,
      label: d.name,
      description: d.branch?.name as string | undefined,
    })),
  };

  return (values: FormValues): FormField[] => {
    const type = values.targetType as PlaylistTargetType;
    const fields: FormField[] = [
      {
        name: "targetType",
        label: typeLabel,
        type: "select",
        required: true,
        half: type !== "ALL",
        clearable: false,
        options: typeOptions.filter((o) => !exclude.includes(o.value)),
        onChange: () => ({ targetRefId: undefined }),
      },
    ];
    if (type !== "ALL") {
      fields.push({
        name: "targetRefId",
        label: targetTypes[type].label,
        type: "select",
        required: true,
        half: true,
        clearable: false,
        options: refOptions[type],
        onChange: (_, next) => onRefChange?.(next),
      });
    }
    return fields;
  };
};

/** Mã của nơi phát, dù lịch gắn với màn hình, chi nhánh hay nhóm */
export const targetRefId = (target: {
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
}) => target.deviceId || target.branchId || target.deviceGroupId || undefined;
