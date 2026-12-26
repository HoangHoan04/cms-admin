import { toOptions } from "@/components/common/OptionList";
import type { FormField } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { CreateDepartmentDto, DepartmentDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import {
  useCreateDepartment,
  useDepartmentDetail,
  useSelectBoxDepartment,
  useUpdateDepartment,
} from "@/hooks/department";
import { useUser } from "@/store/authStore";

/** Thêm phòng ban, hoặc sửa khi có `id` */
export default function DepartmentFormDialog({
  id,
  parentId,
  onClose,
}: {
  id?: string;
  parentId?: string;
  onClose: () => void;
}) {
  const user = useUser();
  const { data, isLoading } = useDepartmentDetail(id);
  const { data: companies, isLoading: loadingCompanies } = useSelectBoxCompany();
  const { data: branches, isLoading: loadingBranches } = useSelectBoxBranch();
  const { data: departments, isLoading: loadingDepartments } = useSelectBoxDepartment();
  const { onCreateDepartment, isLoading: creating } = useCreateDepartment();
  const { onUpdateDepartment, isLoading: updating } = useUpdateDepartment();

  const fields: FormField[] = [
    {
      name: "name",
      label: "Tên phòng ban",
      type: "input",
      half: true,
      required: true,
      placeholder: "Nhập tên phòng ban",
      maxLength: 255,
    },
    {
      name: "code",
      label: "Mã phòng ban",
      type: "input",
      half: true,
      required: true,
      placeholder: "VD: MKT",
      maxLength: 255,
    },
    {
      name: "companyId",
      label: "Công ty",
      type: "select",
      half: true,
      required: true,
      placeholder: "Chọn công ty",
      options: toOptions(companies),
      loading: loadingCompanies,
    },
    {
      name: "branchId",
      label: "Chi nhánh",
      type: "select",
      half: true,
      required: true,
      placeholder: "Chọn chi nhánh",
      options: toOptions(branches),
      loading: loadingBranches,
    },
    {
      name: "parentDepartmentId",
      label: "Phòng ban cha",
      type: "select",
      placeholder: "Chọn phòng ban cha",
      hint: "Bỏ trống nếu là phòng ban cấp cao nhất",
      options: toOptions(departments?.filter((d) => d.id !== id)),
      loading: loadingDepartments,
    },
    {
      name: "description",
      label: "Mô tả",
      type: "textarea",
      placeholder: "Nhập mô tả",
      maxLength: 255,
    },
  ];

  return (
    <FormDialog
      open
      onClose={onClose}
      title={id ? "Sửa phòng ban" : "Thêm phòng ban"}
      submitText={id ? "Lưu thay đổi" : "Thêm phòng ban"}
      loading={isLoading}
      saving={creating || updating}
      fields={fields}
      initialValues={
        id ? data : { companyId: user?.companyId || undefined, parentDepartmentId: parentId }
      }
      onSubmit={async (values) => {
        if (id) await onUpdateDepartment({ ...(values as DepartmentDto), id });
        else await onCreateDepartment(values as CreateDepartmentDto);
        onClose();
      }}
    />
  );
}
