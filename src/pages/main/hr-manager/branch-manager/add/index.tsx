import { toOptions } from "@/components/common/OptionList";
import type { FormField } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import type { BranchDto, CreateBranchDto } from "@/dto";
import { useBranchDetail, useCreateBranch, useUpdateBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useUser } from "@/store/authStore";

const TIMEZONES = [
  "Asia/Ho_Chi_Minh",
  "Asia/Bangkok",
  "Asia/Phnom_Penh",
  "Asia/Vientiane",
  "Asia/Singapore",
  "Asia/Tokyo",
  "UTC",
];

/** Thêm chi nhánh, hoặc sửa khi có `id` */
export default function BranchFormDialog({ id, onClose }: { id?: string; onClose: () => void }) {
  const user = useUser();
  const { data, isLoading } = useBranchDetail(id);
  const { data: companies, isLoading: loadingCompanies } = useSelectBoxCompany();
  const { onCreateBranch, isLoading: creating } = useCreateBranch();
  const { onUpdateBranch, isLoading: updating } = useUpdateBranch();

  const zones =
    data?.timezone && !TIMEZONES.includes(data.timezone)
      ? [data.timezone, ...TIMEZONES]
      : TIMEZONES;

  const fields: FormField[] = [
    {
      name: "name",
      label: "Tên chi nhánh",
      type: "input",
      half: true,
      required: true,
      placeholder: "Nhập tên chi nhánh",
      maxLength: 255,
    },
    {
      name: "code",
      label: "Mã chi nhánh",
      type: "input",
      half: true,
      required: true,
      placeholder: "VD: Q1",
      maxLength: 255,
    },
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
    {
      name: "timezone",
      label: "Múi giờ",
      type: "select",
      options: zones.map((z) => ({ value: z, label: z })),
    },
  ];

  return (
    <FormDialog
      open
      onClose={onClose}
      title={id ? "Sửa chi nhánh" : "Thêm chi nhánh"}
      submitText={id ? "Lưu thay đổi" : "Thêm chi nhánh"}
      loading={isLoading}
      saving={creating || updating}
      fields={fields}
      initialValues={
        id ? data : { companyId: user?.companyId || undefined, timezone: TIMEZONES[0] }
      }
      onSubmit={async (values) => {
        if (id) await onUpdateBranch({ ...(values as BranchDto), id });
        else await onCreateBranch(values as CreateBranchDto);
        onClose();
      }}
    />
  );
}
