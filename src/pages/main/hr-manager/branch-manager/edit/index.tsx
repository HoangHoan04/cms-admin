import { useBranchDetail, useUpdateBranch } from "@/hooks/branch";
import AddBranchSheet from "../add";

export default function EditBranchSheet({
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
  const { data, isLoading } = useBranchDetail(id);
  const { onUpdateBranch, isLoading: isLoadingUpdate } = useUpdateBranch();

  const handleUpdate = async (values: any) => {
    await onUpdateBranch({ ...values, id });
  };

  return (
    <AddBranchSheet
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
