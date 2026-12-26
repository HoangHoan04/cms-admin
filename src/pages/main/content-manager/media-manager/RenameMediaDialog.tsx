import FormDialog from "@/components/layout/FormDialog";
import type { MediaDto } from "@/dto";
import { useUpdateMedia } from "@/hooks/media";

/** Tệp gốc không đổi được sau khi tải lên, chỉ đổi tên hiển thị */
export default function RenameMediaDialog({
  media,
  onClose,
}: {
  media: MediaDto;
  onClose: () => void;
}) {
  const { onUpdateMedia, isLoading } = useUpdateMedia();
  return (
    <FormDialog
      open
      onClose={onClose}
      title="Đổi tên media"
      fields={[{ name: "name", label: "Tên media", type: "input", required: true, maxLength: 255 }]}
      initialValues={{ name: media.name }}
      saving={isLoading}
      submitText="Lưu thay đổi"
      onSubmit={async (values) => {
        await onUpdateMedia({ id: media.id, name: values.name.trim() });
        onClose();
      }}
    />
  );
}
