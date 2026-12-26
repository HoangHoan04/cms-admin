import BaseView from "@/components/layout/BaseView";
import EmployeePermission from "./EmployeePermission";
import RolePermission from "./RolePermission";

const tabs = [
  { key: "role", title: "Theo vai trò", content: <RolePermission /> },
  { key: "employee", title: "Theo nhân viên", content: <EmployeePermission /> },
];

export default function AssignPermissionPage() {
  return <BaseView tabs={tabs} className="overflow-hidden" />;
}
