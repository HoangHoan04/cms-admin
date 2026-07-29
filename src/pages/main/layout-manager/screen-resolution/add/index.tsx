import { enumData } from "@/common/enums";
import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ScreenResolutionDto } from "@/dto/screen-resolution.dto";
import { useCreateScreenResolution } from "@/hooks/screen-resolution";
import { useMemo } from "react";

export default function AddScreenResolutionSheet({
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
  initData?: ScreenResolutionDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: ScreenResolutionDto) => Promise<void>;
}) {
  const { onCreateScreenResolution, isLoading: isLoadingCreate } = useCreateScreenResolution();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "value",
        label: "Giá trị",
        type: "input",
        required: true,
        placeholder: "VD: 1920x1080",
        maxLength: 20,
        gridColumn: "span 3",
      },
      {
        name: "label",
        label: "Tên hiển thị",
        type: "input",
        required: true,
        placeholder: "VD: Full HD (1920x1080) - 16:9",
        maxLength: 200,
        gridColumn: "span 3",
      },
      {
        name: "width",
        label: "Chiều rộng (px)",
        type: "number",
        required: true,
        placeholder: "VD: 1920",
      },
      {
        name: "height",
        label: "Chiều cao (px)",
        type: "number",
        required: true,
        placeholder: "VD: 1080",
      },
      {
        name: "orientation",
        label: "Chiều hiển thị",
        type: "select",
        required: true,
        placeholder: "Chọn chiều hiển thị",
        options: Object.values(enumData.ORIENTATIONS || {}).map((item) => ({
          id: item.id,
          name: item.name,
          value: item.value,
        })),
      },
    ],
    [],
  );

  const handleSubmit = async (values: ScreenResolutionDto) => {
    if (isEdit && handleUpdate) {
      await handleUpdate(values);
    } else {
      await onCreateScreenResolution(values);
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
            {isEdit ? "Chỉnh sửa độ phân giải" : "Tạo mới độ phân giải"}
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
            gridColumns={3}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
