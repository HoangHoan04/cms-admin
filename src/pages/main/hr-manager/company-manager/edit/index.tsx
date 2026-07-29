import { useCompanyDetail, useUpdateCompany } from "@/hooks/company";
import AddCompanySheet from "../add";

export default function EditCompanySheet({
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
  const { data, isLoading } = useCompanyDetail(id);
  const { onUpdateCompany, isLoading: isLoadingUpdate } = useUpdateCompany();

  const handleUpdate = async (values: any) => {
    await onUpdateCompany({ ...values, id });
  };

  return (
    <AddCompanySheet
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
