import { ROUTES } from "@/common/constants";
import { formatDate } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { toOptions } from "@/components/common/OptionList";
import { PersonCell } from "@/components/common/PersonAvatar";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import DetailPanel from "@/components/layout/DetailPanel";
import ExcelButtons from "@/components/layout/ExcelButtons";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { EmployeeAccountDto, EmployeeDto, FilterEmployeeDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useSelectBoxDepartment } from "@/hooks/department";
import {
  useEmployeeDetail,
  usePaginationEmployee,
  useToggleEmployeeStatus,
} from "@/hooks/employee";
import { useTableList } from "@/hooks/table-list";
import { API_ENDPOINTS } from "@/services";
import type { ExcelColumn } from "@/services/excel.service";
import { Ban, Eye, Pencil, RotateCcw, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EmployeeHeader, EmployeeInfo } from "./detail/EmployeeInfo";
import { NewAccountsDialog } from "./NewAccountsDialog";

const routes = ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children;
const editPath = (id: string) => routes.EDIT_EMPLOYEE.path.replace(":id", id);

const OFF_MESSAGE = "Nhân viên này sẽ không đăng nhập được cho tới khi bật lại.";
const genderText: Record<string, string> = { MALE: "Nam", FEMALE: "Nữ" };
const day = (value: unknown) => (value ? formatDate(value as string, "DD/MM/YYYY") : "");

export default function EmployeeManagerPage() {
  const navigate = useNavigate();
  const list = useTableList<FilterEmployeeDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationEmployee(list.params);
  const { data: companies } = useSelectBoxCompany();
  const { data: branches } = useSelectBoxBranch();
  const { data: departments } = useSelectBoxDepartment();
  const { onToggleStatus } = useToggleEmployeeStatus();
  const [detailId, setDetailId] = useState<string | null>(null);
  const [newAccounts, setNewAccounts] = useState<EmployeeAccountDto[]>([]);

  const addButton = (
    <Button asChild>
      <Link to={routes.ADD_EMPLOYEE.path}>
        <UserPlus />
        Thêm nhân viên
      </Link>
    </Button>
  );

  const excelColumns: ExcelColumn<EmployeeDto>[] = [
    { key: "code", header: "Mã nhân viên", sampleValue: "NV001" },
    { key: "fullName", header: "Họ tên", sampleValue: "Nguyễn Văn A" },
    { key: "email", header: "Email", sampleValue: "nguyenvana@example.com" },
    { key: "phone", header: "Số điện thoại", sampleValue: "0900000000" },
    { key: "position", header: "Chức vụ", sampleValue: "Chuyên viên nội dung" },
    {
      key: "gender",
      header: "Giới tính",
      sampleValue: "Nam",
      exportFormatter: (value) => genderText[value] ?? "Khác",
    },
    {
      key: "dateOfBirth",
      header: "Ngày sinh",
      sampleValue: "1995-05-15",
      exportFormatter: day,
    },
    { key: "hireDate", header: "Ngày vào làm", sampleValue: "2020-01-10", exportFormatter: day },
    {
      key: "companyCode",
      header: "Mã công ty",
      sampleValue: "CT001",
      exportFormatter: (_, row) => companies?.find((c) => c.id === row.companyId)?.code,
    },
    {
      key: "branchCode",
      header: "Mã chi nhánh",
      sampleValue: "CN001",
      exportFormatter: (_, row) => branches?.find((b) => b.id === row.branchId)?.code,
    },
    {
      key: "departmentCode",
      header: "Mã phòng ban",
      sampleValue: "PB001",
      exportFormatter: (_, row) => departments?.find((d) => d.id === row.departmentId)?.code,
    },
  ];

  const filterFields: FilterField[] = [
    { key: "companyId", label: "Công ty", type: "select", options: toOptions(companies) },
    { key: "branchId", label: "Chi nhánh", type: "select", options: toOptions(branches) },
    { key: "departmentId", label: "Phòng ban", type: "select", options: toOptions(departments) },
    { key: "code", label: "Mã", type: "text", placeholder: "Nhập mã nhân viên" },
    { key: "phone", label: "Số điện thoại", type: "text", placeholder: "Nhập số điện thoại" },
    activeFilterField,
    { key: "name", label: "Tên nhân viên", type: "search", placeholder: "Tìm tên nhân viên" },
  ];

  const columns: TableColumn<EmployeeDto>[] = [
    {
      field: "fullName",
      header: "Nhân viên",
      width: 210,
      body: (row) => <PersonCell name={row.fullName} sub={row.code} />,
    },
    { field: "position", header: "Chức vụ", width: 180 },
    {
      field: "departmentId",
      header: "Phòng ban",
      width: 140,
      body: (row) => departments?.find((d) => d.id === row.departmentId)?.name ?? "Chưa có",
    },
    {
      field: "branchId",
      header: "Chi nhánh",
      width: 130,
      body: (row) => branches?.find((b) => b.id === row.branchId)?.name ?? "Chưa có",
    },
    { field: "email", header: "Email", width: 190 },
    { field: "phone", header: "Số điện thoại", width: 130, hidden: true },
    { field: "hireDate", header: "Ngày vào làm", width: 120, type: "date", hidden: true },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={row.fullName}
          offMessage={OFF_MESSAGE}
          onToggle={() => onToggleStatus({ id: row.id, isDeleted: !row.isDeleted })}
        />
      ),
    },
  ];

  return (
    <BaseView
      actions={
        <>
          <ExcelButtons
            columns={excelColumns}
            rows={data}
            fileKey="nhan_vien"
            importEndpoint={API_ENDPOINTS.EMPLOYEE.IMPORT_EXCEL}
            onImported={(res) => {
              const accounts = (res.data as { accounts?: EmployeeAccountDto[] })?.accounts;
              if (accounts?.length) setNewAccounts(accounts);
              return refetch();
            }}
          />
          {addButton}
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="employee"
        unit="nhân viên"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        isActiveRow={(row) => row.id === detailId}
        rowActions={[
          { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setDetailId(row.id) },
          {
            key: "edit",
            label: "Chỉnh sửa",
            icon: Pencil,
            onClick: (row) => navigate(editPath(row.id)),
          },
        ]}
        empty={{ icon: Users, action: addButton }}
      />
      {newAccounts.length > 0 && (
        <NewAccountsDialog accounts={newAccounts} onClose={() => setNewAccounts([])} />
      )}
      {detailId && <EmployeePanel id={detailId} onClose={() => setDetailId(null)} />}
    </BaseView>
  );
}

function EmployeePanel({ id, onClose }: { id: string; onClose: () => void }) {
  const confirm = useConfirm();
  const { data, isLoading, refetch } = useEmployeeDetail(id);
  const { onToggleStatus } = useToggleEmployeeStatus();

  const toggle = async () => {
    await onToggleStatus({ id, isDeleted: !data?.isDeleted });
    await refetch();
  };

  return (
    <DetailPanel
      open
      onClose={onClose}
      title="Nhân viên"
      fullPath={routes.DETAIL_EMPLOYEE.path.replace(":id", id)}
      loading={isLoading}
      notFound={!data && "Không tìm thấy nhân viên này"}
      header={data && <EmployeeHeader employee={data} />}
      tabs={[
        { key: "info", title: "Thông tin", content: data && <EmployeeInfo employee={data} /> },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: <ActionLog functionType="EmployeeEntity" functionId={id} />,
        },
      ]}
      footer={
        <>
          {data?.isDeleted ? (
            <Button variant="outline" onClick={() => void toggle().catch(() => undefined)}>
              <RotateCcw />
              Bật lại
            </Button>
          ) : (
            <Button
              variant="destructive-outline"
              onClick={() =>
                confirm({
                  title: `Ngưng hoạt động ${data?.fullName}?`,
                  message: OFF_MESSAGE,
                  confirmText: "Ngưng hoạt động",
                  destructive: true,
                  onConfirm: toggle,
                })
              }
            >
              <Ban />
              Ngưng hoạt động
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to={editPath(id)}>
              <Pencil />
              Chỉnh sửa
            </Link>
          </Button>
        </>
      }
    />
  );
}
