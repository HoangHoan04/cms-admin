import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { BranchSelectDto } from "@/dto";
import type { CompanySelectDto } from "@/dto/company.dto";
import type { DepartmentDto, DepartmentSelectDto } from "@/dto/department.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useCreateDepartment, useSelectBoxDepartment } from "@/hooks/department";
import { useMemo } from "react";

export default function AddDepartmentSheet({
  open,
  onClose,
  onSuccess,
  initData,
  isEdit = false,
  isLoadingUpdate = false,
  handleUpdate,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initData?: DepartmentDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: DepartmentDto) => Promise<void>;
}) {
  const { onCreateDepartment, isLoading: isLoadingCreate } = useCreateDepartment();

  const { data: companyOptions, isLoading: isCompanySelectLoading } = useSelectBoxCompany();
  const { data: branchOptions, isLoading: isBranchSelectLoading } = useSelectBoxBranch();
  const { data: departmentOptions, isLoading: isDepartmentSelectLoading } =
    useSelectBoxDepartment();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "code",
        label: "Mã phòng ban",
        type: "input",
        required: true,
        placeholder: "Nhập mã phòng ban",
        maxLength: 255,
      },
      {
        name: "name",
        label: "Tên phòng ban",
        type: "input",
        required: true,
        placeholder: "Nhập tên phòng ban",
        maxLength: 255,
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
        required: true,
        placeholder: "Chọn chi nhánh",
        options: branchOptions?.map((item: BranchSelectDto) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isBranchSelectLoading,
      },
      {
        name: "parentDepartmentId",
        label: "Phòng ban cha",
        type: "select",
        required: false,
        placeholder: "Chọn phòng ban cha",
        options: departmentOptions?.map((item: DepartmentSelectDto) => ({
          id: item.id,
          name: item.name,
          value: item.id,
        })),
        loading: isDepartmentSelectLoading,
      },
      {
        name: "description",
        label: "Mô tả",
        type: "textarea",
        required: false,
        placeholder: "Nhập mô tả",
        maxLength: 255,
        gridColumn: "span 2",
      },
    ],
    [companyOptions, branchOptions],
  );

  const handleSubmit = async (values: DepartmentDto) => {
    if (isEdit && handleUpdate) {
      await handleUpdate(values);
    } else {
      await onCreateDepartment(values);
    }
    onSuccess?.();
    onClose();
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:min-w-4xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold">
            {isEdit ? "Chỉnh sửa phòng ban" : "Tạo mới phòng ban"}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6">
          <FormCustom
            fields={formFields}
            initialValues={initData}
            loading={isLoadingUpdate || isLoadingCreate}
            onSubmit={handleSubmit}
            onCancel={onClose}
            submitText="Lưu"
            cancelText="Hủy"
            gap="20px"
            gridColumns={2}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
