import { ROUTES } from "@/common/constants";
import { EmptyState } from "@/components/common/EmptyState";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { useEmployeeDetail } from "@/hooks/employee";
import { Pencil, UserX } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { EmployeeHeader, EmployeeInfo } from "./EmployeeInfo";

const routes = ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER;

export default function DetailEmployeePage() {
  const { id = "" } = useParams();
  const { data, isLoading } = useEmployeeDetail(id);

  return (
    <BaseView
      title={data?.fullName}
      isLoading={isLoading}
      padded
      tabs={
        data && [
          {
            key: "info",
            title: "Thông tin",
            content: (
              <div className="flex max-w-xl flex-col gap-6">
                <EmployeeHeader employee={data} />
                <EmployeeInfo employee={data} />
              </div>
            ),
          },
          {
            key: "logs",
            title: "Lịch sử thao tác",
            content: (
              <div className="max-w-3xl">
                <ActionLog functionType="EmployeeEntity" functionId={id} />
              </div>
            ),
          },
        ]
      }
      actions={
        data && (
          <Button asChild variant="outline">
            <Link to={routes.children.EDIT_EMPLOYEE.path.replace(":id", id)}>
              <Pencil />
              Chỉnh sửa
            </Link>
          </Button>
        )
      }
    >
      <EmptyState icon={UserX} title="Không tìm thấy nhân viên này">
        <Button asChild variant="outline">
          <Link to={routes.path}>Về danh sách nhân viên</Link>
        </Button>
      </EmptyState>
    </BaseView>
  );
}
