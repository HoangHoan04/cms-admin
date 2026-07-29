import { formatTime, formatToSeconds } from "@/common/helpers/formatHelper";
import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { TimeSlotDto } from "@/dto/time-slot.dto";
import { useCreateTimeSlot } from "@/hooks/time-slot";
import { useToast } from "@/store/toastStore";
import { useMemo } from "react";

export default function AddTimeSlotSheet({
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
  initData?: TimeSlotDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: TimeSlotDto) => Promise<void>;
}) {
  const { onCreate, isLoading: isLoadingCreate } = useCreateTimeSlot();
  const { showToast } = useToast();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "name",
        label: "Tên khung giờ",
        type: "input",
        required: true,
        placeholder: "VD: Giờ cao điểm sáng",
        maxLength: 200,
        gridColumn: "span 2",
      },
      {
        name: "startTime",
        label: "Giờ bắt đầu",
        type: "timePicker",
        required: true,
      },
      {
        name: "endTime",
        label: "Giờ kết thúc",
        type: "timePicker",
        required: true,
      },
      {
        name: "description",
        label: "Mô tả",
        type: "textarea",
        placeholder: "Mô tả khung giờ phát",
        maxLength: 500,
        gridColumn: "span 2",
      },
    ],
    [],
  );

  const initialValues = useMemo(() => {
    if (!initData) return undefined;
    return {
      ...initData,
      startTime: initData.startTime ? formatTime(initData.startTime) : "",
      endTime: initData.endTime ? formatTime(initData.endTime) : "",
    };
  }, [initData]);

  const handleSubmit = async (values: Record<string, string>) => {
    if (values.startTime && values.endTime && values.startTime >= values.endTime) {
      showToast({
        type: "error",
        title: "Lỗi",
        message: "Giờ bắt đầu phải nhỏ hơn giờ kết thúc",
        timeout: 3000,
      });
      return;
    }

    const payload = {
      name: values.name,
      startTime: formatToSeconds(values.startTime),
      endTime: formatToSeconds(values.endTime),
      description: values.description || undefined,
    };

    if (isEdit && handleUpdate) {
      await handleUpdate({ ...(initData as TimeSlotDto), ...payload });
    } else {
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
          <SheetTitle className="text-lg font-bold">
            {isEdit ? "Chỉnh sửa khung giờ phát" : "Thêm khung giờ phát"}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6">
          <FormCustom
            fields={formFields}
            initialValues={initialValues}
            loading={isLoadingUpdate || isLoadingCreate}
            onSubmit={handleSubmit}
            onCancel={onClose}
            submitText="Lưu"
            cancelText="Hủy"
            gap="20px"
            gridColumns={2}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
