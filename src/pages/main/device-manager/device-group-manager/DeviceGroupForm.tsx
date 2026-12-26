import { toOptions } from "@/components/common/OptionList";
import type { FormField } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { CreateDeviceGroupDto, DeviceGroupDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useCreateDeviceGroup, useUpdateDeviceGroup } from "@/hooks/device-group";

export default function DeviceGroupForm({
  group,
  onClose,
}: {
  group?: DeviceGroupDto;
  onClose: () => void;
}) {
  const { data: branches, isLoading: loadingBranches } = useSelectBoxBranch();
  const { onCreateDeviceGroup, isLoading: creating } = useCreateDeviceGroup();
  const { onUpdateDeviceGroup, isLoading: updating } = useUpdateDeviceGroup();

  const fields: FormField[] = [
    {
      name: "name",
      label: "Tên nhóm",
      type: "input",
      required: true,
      half: true,
      maxLength: 255,
      placeholder: "Ví dụ: Bảng menu",
    },
    {
      name: "code",
      label: "Mã nhóm",
      type: "input",
      required: true,
      half: true,
      maxLength: 50,
      placeholder: "Ví dụ: MENU",
    },
    {
      name: "branchId",
      label: "Chi nhánh",
      type: "select",
      required: true,
      options: toOptions(branches),
      loading: loadingBranches,
    },
    { name: "description", label: "Mô tả", type: "textarea", placeholder: "Không bắt buộc" },
  ];

  return (
    <FormDialog
      open
      onClose={onClose}
      title={group ? "Sửa nhóm thiết bị" : "Tạo nhóm thiết bị"}
      fields={fields}
      initialValues={
        group && {
          name: group.name,
          code: group.code,
          branchId: group.branchId,
          description: group.description ?? "",
        }
      }
      saving={creating || updating}
      submitText={group ? "Lưu thay đổi" : "Tạo nhóm"}
      onSubmit={async (values) => {
        const body = values as CreateDeviceGroupDto;
        if (group) await onUpdateDeviceGroup({ ...body, id: group.id });
        else await onCreateDeviceGroup(body);
        onClose();
      }}
    />
  );
}
