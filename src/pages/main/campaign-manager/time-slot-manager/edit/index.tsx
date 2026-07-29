import { useTimeSlotDetail, useUpdateTimeSlot } from "@/hooks/time-slot";
import AddTimeSlotSheet from "../add";

export default function EditTimeSlotSheet({
  open,
  onClose,
  onSuccess,
  id,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  id: string;
}) {
  const { data, isLoading } = useTimeSlotDetail(id);
  const { onUpdate, isLoading: isLoadingUpdate } = useUpdateTimeSlot();

  const handleUpdate = async (values: any) => {
    await onUpdate({ ...values, id });
  };

  return (
    <AddTimeSlotSheet
      open={open}
      onClose={onClose}
      isEdit
      initData={data}
      isLoadingUpdate={isLoading || isLoadingUpdate}
      handleUpdate={handleUpdate}
      onSuccess={onSuccess}
    />
  );
}
