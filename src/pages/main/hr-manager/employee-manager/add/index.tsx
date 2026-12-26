import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { toOptions } from "@/components/common/OptionList";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormSection, type FormValues } from "@/components/layout/FormCustom";
import type { CreateEmployeeDto, EmployeeAccountDto, EmployeeDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useSelectBoxDepartment } from "@/hooks/department";
import { useCreateEmployee, useEmployeeDetail, useUpdateEmployee } from "@/hooks/employee";
import { useUser } from "@/store/authStore";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { NewAccountsDialog } from "../NewAccountsDialog";

const listPath = ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.path;

/** Trang thêm nhân viên, và sửa khi đường dẫn có `:id` */
export default function EmployeeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useUser();
  const { data, isLoading } = useEmployeeDetail(id);
  const { data: companies, isLoading: loadingCompanies } = useSelectBoxCompany();
  const { data: branches, isLoading: loadingBranches } = useSelectBoxBranch();
  const { data: departments, isLoading: loadingDepartments } = useSelectBoxDepartment();
  const { onCreateEmployee, isLoading: creating } = useCreateEmployee();
  const { onUpdateEmployee, isLoading: updating } = useUpdateEmployee();

  const [created, setCreated] = useState<{ account: EmployeeAccountDto; leave: boolean }>();

  const sections: FormSection[] = [
    {
      title: "Thông tin cá nhân",
      description: "Dùng để liên hệ và đăng nhập.",
      fields: [
        {
          name: "fullName",
          label: "Họ tên",
          type: "input",
          half: true,
          required: true,
          placeholder: "Nhập họ tên",
          maxLength: 100,
        },
        {
          name: "code",
          label: "Mã nhân viên",
          type: "input",
          half: true,
          required: true,
          placeholder: "VD: NV008",
          maxLength: 50,
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          half: true,
          placeholder: "Nhập email",
          maxLength: 100,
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
          name: "gender",
          label: "Giới tính",
          type: "select",
          half: true,
          placeholder: "Chọn giới tính",
          options: Object.values(enumData.GENDER).map((g) => ({ value: g.code, label: g.name })),
        },
        { name: "dateOfBirth", label: "Ngày sinh", type: "date", half: true },
      ],
    },
    {
      title: "Tổ chức",
      description: "Nơi nhân viên làm việc.",
      fields: [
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
          placeholder: "Chọn chi nhánh",
          options: toOptions(branches),
          loading: loadingBranches,
        },
        {
          name: "departmentId",
          label: "Phòng ban",
          type: "select",
          half: true,
          placeholder: "Chọn phòng ban",
          options: toOptions(departments),
          loading: loadingDepartments,
        },
        {
          name: "position",
          label: "Chức vụ",
          type: "input",
          half: true,
          placeholder: "Nhập chức vụ",
          maxLength: 100,
        },
        { name: "hireDate", label: "Ngày vào làm", type: "date", half: true },
      ],
    },
  ];

  const create = async (values: FormValues, leave: boolean) => {
    const { account } = await onCreateEmployee(values as CreateEmployeeDto);
    setCreated({ account, leave });
  };

  return (
    <BaseView isLoading={isLoading} className="overflow-hidden">
      <FormCustom
        sections={sections}
        initialValues={
          id
            ? data
            : { companyId: user?.companyId || undefined, hireDate: new Date().toISOString() }
        }
        saving={creating || updating}
        submitText={id ? "Lưu thay đổi" : "Thêm nhân viên"}
        submitAndReset={
          id
            ? undefined
            : { label: "Lưu và thêm tiếp", onSubmit: (values) => create(values, false) }
        }
        onCancel={() => navigate(-1)}
        onSubmit={async (values) => {
          if (!id) return create(values, true);
          await onUpdateEmployee({ ...(values as EmployeeDto), id });
          navigate(listPath);
        }}
      />
      {created && (
        <NewAccountsDialog
          accounts={[created.account]}
          onClose={() => {
            setCreated(undefined);
            if (created.leave) navigate(listPath);
          }}
        />
      )}
    </BaseView>
  );
}
