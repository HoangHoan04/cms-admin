import type { FormField } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { CompanyDto, CreateCompanyDto } from "@/dto";
import { useCompanyDetail, useCreateCompany, useUpdateCompany } from "@/hooks/company";

const fields: FormField[] = [
  {
    name: "name",
    label: "Tên công ty",
    type: "input",
    half: true,
    required: true,
    placeholder: "Nhập tên công ty",
    maxLength: 255,
  },
  {
    name: "code",
    label: "Mã công ty",
    type: "input",
    half: true,
    required: true,
    placeholder: "VD: MH",
    maxLength: 255,
  },
  {
    name: "address",
    label: "Địa chỉ",
    type: "input",
    placeholder: "Nhập địa chỉ",
    maxLength: 255,
  },
  {
    name: "phone",
    label: "Số điện thoại",
    type: "input",
    half: true,
    placeholder: "Nhập số điện thoại",
    maxLength: 20,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    half: true,
    placeholder: "Nhập email",
    maxLength: 255,
  },
];

/** Thêm công ty, hoặc sửa khi có `id` */
export default function CompanyFormDialog({ id, onClose }: { id?: string; onClose: () => void }) {
  const { data, isLoading } = useCompanyDetail(id);
  const { onCreateCompany, isLoading: creating } = useCreateCompany();
  const { onUpdateCompany, isLoading: updating } = useUpdateCompany();

  return (
    <FormDialog
      open
      onClose={onClose}
      title={id ? "Sửa công ty" : "Thêm công ty"}
      submitText={id ? "Lưu thay đổi" : "Thêm công ty"}
      loading={isLoading}
      saving={creating || updating}
      fields={fields}
      initialValues={data}
      onSubmit={async (values) => {
        if (id) await onUpdateCompany({ ...(values as CompanyDto), id });
        else await onCreateCompany(values as CreateCompanyDto);
        onClose();
      }}
    />
  );
}
