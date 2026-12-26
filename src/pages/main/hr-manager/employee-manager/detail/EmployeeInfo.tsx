import { enumData } from "@/common/enums";
import { formatDate } from "@/common/helpers";
import { InfoList } from "@/components/common/InfoList";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import { RoleBadges } from "@/components/common/RoleBadges";
import { StatusTag } from "@/components/ui/status-tag";
import type { EmployeeDto } from "@/dto";

const day = (value?: Date | string) => (value ? formatDate(value as string, "DD/MM/YYYY") : "");

export function EmployeeHeader({ employee }: { employee: EmployeeDto }) {
  return (
    <div className="flex items-center gap-3.5">
      <PersonAvatar name={employee.fullName} className="size-13 text-lg" />
      <div className="min-w-0">
        <p className="truncate text-lg font-semibold">{employee.fullName}</p>
        <p className="truncate text-muted-foreground">
          {[employee.position, employee.code].filter(Boolean).join(", ")}
        </p>
      </div>
    </div>
  );
}

export function EmployeeInfo({ employee }: { employee: EmployeeDto }) {
  const gender = Object.values(enumData.GENDER).find((g) => g.code === employee.gender)?.name;
  return (
    <div className="flex flex-col gap-5">
      <InfoList
        title="Liên hệ"
        items={[
          { label: "Email", value: employee.email },
          { label: "Số điện thoại", value: employee.phone },
          { label: "Giới tính", value: gender },
          { label: "Ngày sinh", value: day(employee.dateOfBirth) },
        ]}
      />
      <InfoList
        title="Tổ chức"
        items={[
          { label: "Công ty", value: employee.company?.name },
          { label: "Chi nhánh", value: employee.branch?.name },
          { label: "Phòng ban", value: employee.department?.name },
          { label: "Ngày vào làm", value: day(employee.hireDate) },
          { label: "Ngày nghỉ việc", value: day(employee.terminationDate) },
          {
            label: "Hoạt động",
            value: (
              <StatusTag
                tone={employee.isDeleted ? "off" : "ok"}
                value={employee.isDeleted ? "Đã ngưng" : "Đang làm việc"}
              />
            ),
          },
        ]}
      />
      <section>
        <h3 className="mb-2 font-semibold">Vai trò</h3>
        <RoleBadges employeeId={employee.id} />
      </section>
    </div>
  );
}
