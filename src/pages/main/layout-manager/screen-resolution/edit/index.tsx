import { useScreenResolutionDetail, useUpdateScreenResolution } from "@/hooks/screen-resolution";
import AddScreenResolutionSheet from "../add";

export default function EditScreenResolutionSheet({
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
  const { data, isLoading } = useScreenResolutionDetail(id);
  const { onUpdateScreenResolution, isLoading: isLoadingUpdate } = useUpdateScreenResolution();

  const handleUpdate = async (values: any) => {
    await onUpdateScreenResolution({ ...values, id });
  };

  return (
    <AddScreenResolutionSheet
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
