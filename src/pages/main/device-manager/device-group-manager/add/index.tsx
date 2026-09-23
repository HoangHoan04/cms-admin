import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { DeviceGroupDto } from "@/dto/device-group.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useCreateDeviceGroup } from "@/hooks/device-group";
import { useMemo } from "react";

export default function AddDeviceGroupSheet({
  open,
  onClose,
  onSuccess,
  initData,
  isEdit = false,
  isLoadingUpdate = false,
  handleUpdate,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initData?: DeviceGroupDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: DeviceGroupDto) => Promise<void>;
}) {
  const { onCreateDeviceGroup, isLoading: isLoadingCreate } = useCreateDeviceGroup();
  const { data: branchOptions, isLoading: isBranchLoading } = useSelectBoxBranch();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "branchId",
        label: "Chi nhánh",
        type: "select",
        required: true,
        placeholder: "Chọn chi nhánh",
        options: branchOptions?.map((item) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isBranchLoading,
        col: 24,
      },
      {
        name: "code",
        label: "Mã nhóm thiết bị",
        type: "input",
        required: true,
        placeholder: "Nhập mã nhóm thiết bị",
        maxLength: 100,
        col: 24,
      },
      {
        name: "name",
        label: "Tên nhóm thiết bị",
        type: "input",
        required: true,
        placeholder: "Nhập tên nhóm thiết bị",
        maxLength: 100,
        col: 24,
      },
      {
        name: "description",
        label: "Mô tả",
        type: "textarea",
        required: false,
        placeholder: "Nhập mô tả nhóm",
        maxLength: 500,
        col: 24,
      },
    ],
    [branchOptions, isBranchLoading],
  );

  const handleSubmit = async (values: DeviceGroupDto) => {
    if (isEdit && handleUpdate) {
      await handleUpdate(values);
    } else {
      await onCreateDeviceGroup(values);
    }
    onSuccess?.();
    onClose();
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:min-w-4xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold">
            {isEdit ? "Chỉnh sửa nhóm thiết bị" : "Tạo mới nhóm thiết bị"}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6">
          <FormCustom
            fields={formFields}
            initialValues={initData}
            loading={isLoadingUpdate || isLoadingCreate}
            onSubmit={handleSubmit}
            onCancel={onClose}
            submitText="Lưu"
            cancelText="Hủy"
            gap="20px"
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
