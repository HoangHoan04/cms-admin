import BaseView from "@/components/layout/BaseView";
import { useRoleDetail } from "@/hooks/role";
import { useParams } from "react-router-dom";
import { RoleEmployees } from "./RoleEmployeesPanel";

export default function RoleEmployeePage() {
  const { id = "" } = useParams();
  const { data, isLoading } = useRoleDetail(id);
  return (
    <BaseView title={data?.name} isLoading={isLoading} padded>
      <div className="flex w-full max-w-xl flex-1 flex-col">
        <RoleEmployees roleId={id} />
      </div>
    </BaseView>
  );
}
