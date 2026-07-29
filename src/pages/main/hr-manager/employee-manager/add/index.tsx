import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import type { BranchSelectDto } from "@/dto";
import type { CompanySelectDto } from "@/dto/company.dto";
import type { DepartmentSelectDto } from "@/dto/department.dto";
import type { EmployeeDto } from "@/dto/employee.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useSelectBoxDepartment } from "@/hooks/department";
import { useCreateEmployee } from "@/hooks/employee";
import { useRouter } from "@/routes/hooks";
import { useMemo } from "react";

function AddEmployeePage({
  initData,
  isEdit = false,
  handleUpdate,
  title = "Tạo mới nhân viên",
  isLoadingUpdate = false,
  onCancel,
}: {
  initData?: EmployeeDto;
  isEdit?: boolean;
  handleUpdate?: (data: EmployeeDto) => void;
  title?: string;
  isLoadingUpdate?: boolean;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const { onCreateEmployee, isLoading: isLoadingCreate } = useCreateEmployee();

  const { data: companyOptions, isLoading: isCompanySelectLoading } = useSelectBoxCompany();
  const { data: branchOptions, isLoading: isBranchSelectLoading } = useSelectBoxBranch();
  const { data: departmentOptions, isLoading: isDepartmentSelectLoading } =
    useSelectBoxDepartment();

  const formFields = useMemo((): FormField[] => {
    return [
      {
        name: "code",
        label: "Mã nhân viên",
        type: "input",
        required: true,
        placeholder: "Nhập mã nhân viên",
        maxLength: 50,
      },
      {
        name: "fullName",
        label: "Họ tên",
        type: "input",
        required: true,
        placeholder: "Nhập họ tên",
        maxLength: 100,
      },
      {
        name: "email",
        label: "Email",
        type: "input",
        required: false,
        placeholder: "Nhập email",
        maxLength: 100,
      },
      {
        name: "companyId",
        label: "Công ty",
        type: "select",
        required: true,
        placeholder: "Chọn công ty",
        options: companyOptions?.map((item: CompanySelectDto) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isCompanySelectLoading,
      },
      {
        name: "branchId",
        label: "Chi nhánh",
        type: "select",
        required: false,
        placeholder: "Chọn chi nhánh",
        options: branchOptions?.map((item: BranchSelectDto) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isBranchSelectLoading,
      },
      {
        name: "departmentId",
        label: "Phòng ban",
        type: "select",
        required: false,
        placeholder: "Chọn phòng ban",
        options: departmentOptions?.map((item: DepartmentSelectDto) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isDepartmentSelectLoading,
      },
      {
        name: "phone",
        label: "Số điện thoại",
        type: "input",
        required: false,
        placeholder: "Nhập số điện thoại",
        maxLength: 20,
      },
      {
        name: "position",
        label: "Chức vụ",
        type: "input",
        required: false,
        placeholder: "Nhập chức vụ",
        maxLength: 100,
      },
      {
        name: "gender",
        label: "Giới tính",
        type: "select",
        required: false,
        placeholder: "Chọn giới tính",
        options: Object.values(enumData.GENDER).map((gender) => ({
          id: gender.code,
          name: gender.name,
          value: gender.code,
        })),
      },
      {
        name: "dateOfBirth",
        label: "Ngày sinh",
        type: "datePicker",
        required: false,
      },
      {
        name: "hireDate",
        label: "Ngày vào làm",
        type: "datePicker",
        required: false,
      },
    ];
  }, [companyOptions, branchOptions, departmentOptions]);

  const handleSubmit = (values: EmployeeDto) => {
    if (isEdit && handleUpdate) {
      handleUpdate(values);
    } else {
      onCreateEmployee(values);
    }
  };

  const goBack = () => {
    router.back();
  };

  return (
    <BaseView>
      <FormCustom
        title={title}
        showDivider={true}
        fields={formFields}
        initialValues={initData}
        loading={isLoadingUpdate || isLoadingCreate}
        onSubmit={handleSubmit}
        onCancel={onCancel || goBack}
        submitText="Lưu"
        cancelText="Hủy"
        gap="20px"
        gridColumns={3}
      />
    </BaseView>
  );
}

export default AddEmployeePage;
