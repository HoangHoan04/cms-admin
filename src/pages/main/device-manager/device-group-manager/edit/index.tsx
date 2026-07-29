import { useDeviceGroupDetail, useUpdateDeviceGroup } from "@/hooks/device-group";
import AddDeviceGroupSheet from "../add";

export default function EditDeviceGroupSheet({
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
  const { data, isLoading } = useDeviceGroupDetail(id);
  const { onUpdateDeviceGroup, isLoading: isLoadingUpdate } = useUpdateDeviceGroup();

  const handleUpdate = async (values: any) => {
    await onUpdateDeviceGroup({ ...values, id });
  };

  return (
    <AddDeviceGroupSheet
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
