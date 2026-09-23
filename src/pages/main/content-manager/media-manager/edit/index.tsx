import { useMediaDetail, useUpdateMedia } from "@/hooks/media";
import AddMediaSheet from "../add";

export default function EditMediaSheet({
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
  const { data, isLoading } = useMediaDetail(id);
  const { onUpdateMedia, isLoading: isLoadingUpdate } = useUpdateMedia();

  const handleUpdate = async (values: any) => {
    await onUpdateMedia({ ...values, id });
  };

  return (
    <AddMediaSheet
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
