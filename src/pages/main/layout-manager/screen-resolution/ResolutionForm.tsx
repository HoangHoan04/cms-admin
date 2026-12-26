import type { FormField, FormValues } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { ScreenResolutionDto } from "@/dto";
import { useCreateScreenResolution, useUpdateScreenResolution } from "@/hooks/screen-resolution";
import { ScreenShape } from "./ScreenShape";

const orientationOf = (width: number, height: number) =>
  width === height ? "SQUARE" : width > height ? "LANDSCAPE" : "PORTRAIT";

const sizeField = (name: string, label: string): FormField => ({
  name,
  label,
  type: "number",
  required: true,
  half: true,
  min: 1,
  max: 20000,
});

const fields: FormField[] = [
  sizeField("width", "Chiều rộng (px)"),
  sizeField("height", "Chiều cao (px)"),
  {
    name: "shape",
    label: "Hình dạng",
    type: "custom",
    hint: "Chiều hiển thị ngang, dọc hay vuông được tính từ rộng và cao.",
    render: ({ values: { width, height } }) => (
      <div className="flex h-[150px] flex-col items-center justify-center gap-2 rounded-md bg-surface-2">
        {width > 0 && height > 0 && (
          <>
            <ScreenShape width={width} height={height} size={104} />
            <span className="text-xs text-muted-foreground tabular-nums">
              {width} × {height}
            </span>
          </>
        )}
      </div>
    ),
  },
  {
    name: "label",
    label: "Tên hiển thị",
    type: "input",
    required: true,
    maxLength: 200,
    placeholder: "Ví dụ: 2K QHD, 16:9",
  },
];

export default function ResolutionForm({
  item,
  onClose,
}: {
  item?: ScreenResolutionDto;
  onClose: () => void;
}) {
  const { onCreateScreenResolution, isLoading: creating } = useCreateScreenResolution();
  const { onUpdateScreenResolution, isLoading: updating } = useUpdateScreenResolution();

  const submit = async ({ width, height, label }: FormValues) => {
    const body = {
      width,
      height,
      label: label.trim(),
      value: `${width}x${height}`,
      orientation: orientationOf(width, height),
    };
    if (item) await onUpdateScreenResolution({ ...body, id: item.id });
    else await onCreateScreenResolution(body);
    onClose();
  };

  return (
    <FormDialog
      open
      onClose={onClose}
      title={item ? "Sửa độ phân giải" : "Thêm độ phân giải"}
      fields={fields}
      initialValues={item && { width: item.width, height: item.height, label: item.label }}
      saving={creating || updating}
      submitText={item ? "Lưu thay đổi" : "Thêm độ phân giải"}
      onSubmit={submit}
    />
  );
}
