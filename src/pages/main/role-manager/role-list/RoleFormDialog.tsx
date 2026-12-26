import { ROUTES } from "@/common/constants";
import { toOptions } from "@/components/common/OptionList";
import type { FormField } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { CreateRoleDto, RoleDto } from "@/dto";
import { useSelectBoxCompany } from "@/hooks/company";
import { useCanOpen } from "@/hooks/permission";
import { useCreateRole, useRoleDetail, useUpdateRole } from "@/hooks/role";
import { useUser } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

const permissionPath = ROUTES.MAIN.ROLE_MANAGER.children.ASSIGN_PERMISSION.path;

/** Tạo vai trò rồi chuyển thẳng sang phân quyền, hoặc sửa khi có `id` */
export default function RoleFormDialog({ id, onClose }: { id?: string; onClose: () => void }) {
  const user = useUser();
  const navigate = useNavigate();
  const canAssign = useCanOpen()(permissionPath);
  const { data, isLoading } = useRoleDetail(id);
  const { data: companies, isLoading: loadingCompanies } = useSelectBoxCompany();
  const { onCreateRole, isLoading: creating } = useCreateRole();
  const { onUpdateRole, isLoading: updating } = useUpdateRole();

  const fields: FormField[] = [
    {
      name: "companyId",
      label: "Công ty",
      type: "select",
      required: true,
      placeholder: "Chọn công ty",
      options: toOptions(companies),
      loading: loadingCompanies,
    },
    {
      name: "name",
      label: "Tên vai trò",
      type: "input",
      half: true,
      required: true,
      placeholder: "Nhập tên vai trò",
      maxLength: 255,
    },
    {
      name: "code",
      label: "Mã vai trò",
      type: "input",
      half: true,
      required: true,
      disabled: !!id,
      placeholder: "VD: EDITOR",
      maxLength: 255,
    },
    {
      name: "description",
      label: "Mô tả",
      type: "textarea",
      placeholder: "Nhập mô tả",
      maxLength: 255,
    },
  ];

  const createText = canAssign ? "Tạo và phân quyền" : "Tạo vai trò";

  return (
    <FormDialog
      open
      onClose={onClose}
      title={id ? "Sửa vai trò" : "Tạo vai trò"}
      submitText={id ? "Lưu thay đổi" : createText}
      loading={isLoading}
      saving={creating || updating}
      fields={fields}
      initialValues={id ? data : { companyId: user?.companyId || undefined }}
      onSubmit={async (values) => {
        if (id) {
          await onUpdateRole({ ...(values as RoleDto), id });
          onClose();
          return;
        }
        const res = await onCreateRole(values as CreateRoleDto);
        onClose();
        if (canAssign)
          navigate(res.data?.id ? `${permissionPath}?role=${res.data.id}` : permissionPath);
      }}
    />
  );
}
