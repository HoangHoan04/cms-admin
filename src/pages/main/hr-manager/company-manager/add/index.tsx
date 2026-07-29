import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { CompanyDto } from "@/dto/company.dto";
import { useCreateCompany } from "@/hooks/company";
import { useMemo } from "react";

export default function AddCompanySheet({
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
  initData?: CompanyDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: CompanyDto) => Promise<void>;
}) {
  const { onCreateCompany, isLoading: isLoadingCreate } = useCreateCompany();

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "code",
        label: "Mã công ty",
        type: "input",
        required: true,
        placeholder: "Nhập mã công ty",
        maxLength: 255,
      },
      {
        name: "name",
        label: "Tên công ty",
        type: "input",
        required: true,
        placeholder: "Nhập tên công ty",
        maxLength: 255,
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
    ],
    [],
  );

  const handleSubmit = async (values: CompanyDto) => {
    if (isEdit && handleUpdate) {
      await handleUpdate(values);
    } else {
      await onCreateCompany(values);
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
        className="w-full sm:min-w-2xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold">
            {isEdit ? "Chỉnh sửa công ty" : "Tạo mới công ty"}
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
            gridColumns={1}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
