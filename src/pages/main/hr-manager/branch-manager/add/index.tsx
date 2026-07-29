import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { CompanySelectDto } from "@/dto";
import type { BranchDto } from "@/dto/branch.dto";
import { useCreateBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useMemo } from "react";

export default function AddBranchSheet({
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
  initData?: BranchDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: BranchDto) => Promise<void>;
}) {
  const { onCreateBranch, isLoading: isLoadingCreate } = useCreateBranch();
  const { data: companyOptions, isLoading: isCompanySelectLoading } = useSelectBoxCompany();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "code",
        label: "Mã chi nhánh",
        type: "input",
        required: true,
        placeholder: "Nhập mã chi nhánh",
        maxLength: 255,
      },
      {
        name: "name",
        label: "Tên chi nhánh",
        type: "input",
        required: true,
        placeholder: "Nhập tên chi nhánh",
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
        name: "address",
        label: "Địa chỉ",
        type: "input",
        required: false,
        placeholder: "Nhập địa chỉ",
        maxLength: 255,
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
        name: "email",
        label: "Email",
        type: "input",
        required: false,
        placeholder: "Nhập email",
        maxLength: 255,
      },
      {
        name: "timezone",
        label: "Múi giờ",
        type: "input",
        required: false,
        placeholder: "VD: Asia/Ho_Chi_Minh",
        maxLength: 50,
      },
    ],
    [companyOptions, isCompanySelectLoading],
  );

  const handleSubmit = async (values: BranchDto) => {
    if (isEdit && handleUpdate) {
      await handleUpdate(values);
    } else {
      await onCreateBranch(values);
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
            {isEdit ? "Chỉnh sửa chi nhánh" : "Tạo mới chi nhánh"}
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
