import BaseView from "@/components/layout/BaseView";
import { Shield, User } from "lucide-react";
import PermissionEmployee from "./perrmission-employee";
import PermissionRole from "./perrmission-role";

const tabs = [
  {
    key: "role",
    title: "Phân quyền vai trò",
    icon: <Shield className="size-4" />,
    content: (
      <div className="flex flex-col gap-6 p-6">
        <PermissionRole />
      </div>
    ),
  },
  {
    key: "employee",
    title: "Phân quyền nhân viên",
    icon: <User className="size-4" />,
    content: (
      <div className="flex flex-col gap-6 p-6">
        <PermissionEmployee />
      </div>
    ),
  },
];

export default function AssignPermissionPage() {
  return <BaseView tabs={tabs} />;
}
