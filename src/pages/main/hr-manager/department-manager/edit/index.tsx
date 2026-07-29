import { useDepartmentDetail, useUpdateDepartment } from "@/hooks/department";
import AddDepartmentSheet from "../add";

export default function EditDepartmentSheet({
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
  const { data, isLoading } = useDepartmentDetail(id);
  const { onUpdateDepartment, isLoading: isLoadingUpdate } = useUpdateDepartment();

  const handleUpdate = async (values: any) => {
    await onUpdateDepartment({ ...values, id });
  };

  return (
    <AddDepartmentSheet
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
