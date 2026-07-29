import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { PaginationDto } from "@/dto";
import type { EmployeeDto, FilterEmployeeDto } from "@/dto/employee.dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { useSelectBoxDepartment } from "@/hooks/department";
import { usePaginationEmployee, useToggleEmployeeStatus } from "@/hooks/employee";

import { useRouter } from "@/routes/hooks";
import { CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

const initFilter: FilterEmployeeDto = {
  code: "",
  name: "",
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function EmployeeManagerPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterEmployeeDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterEmployeeDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<EmployeeDto[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleEmployeeStatus();

  const { data, isLoading, refetch, total } = usePaginationEmployee(pagination);
  const { data: companyOptions } = useSelectBoxCompany();
  const { data: branchOptions } = useSelectBoxBranch();
  const { data: departmentOptions } = useSelectBoxDepartment();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterEmployeeDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: EmployeeDto, type: ActionType) => {
    setSelectedEmployee(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedEmployee || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedEmployee.id, isDeleted: true });
        break;
      case "activate":
        await onToggleStatus({ id: selectedEmployee.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedEmployee(null);
    setActionType(null);
  };

  const handleCreate = () => {
    router.push(ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.ADD_EMPLOYEE.path);
  };

  const filterFields: FilterField[] = [
    {
      key: "code",
      label: "Mã nhân viên",
      type: "input",
      placeholder: "Nhập mã nhân viên",
      col: 6,
    },
    {
      key: "name",
      label: "Tên nhân viên",
      type: "input",
      placeholder: "Nhập tên nhân viên",
      col: 6,
    },
    {
      key: "phone",
      label: "Số điện thoại",
      type: "input",
      placeholder: "Nhập số điện thoại",
      col: 6,
    },
    {
      key: "companyId",
      label: "Công ty",
      type: "select",
      placeholder: "Chọn công ty",
      options: companyOptions?.map((item) => ({
        id: item.id,
        name: item.name,
        value: item.id,
      })),
      col: 6,
    },
    {
      key: "branchId",
      label: "Chi nhánh",
      type: "select",
      placeholder: "Chọn chi nhánh",
      options: branchOptions?.map((item) => ({
        id: item.id,
        name: item.name,
        value: item.id,
      })),
      col: 6,
    },
    {
      key: "departmentId",
      label: "Phòng ban",
      type: "select",
      placeholder: "Chọn phòng ban",
      options: departmentOptions?.map((item) => ({
        id: item.id,
        name: item.name,
        value: item.id,
      })),
      col: 6,
    },
    {
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_FILTER || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<EmployeeDto>[] = [
    {
      field: "code",
      header: "Mã nhân viên",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "fullName",
      header: "Họ tên",
      width: 200,
      sortable: true,
    },
    {
      field: "email",
      header: "Email",
      width: 200,
      sortable: true,
    },
    {
      field: "phone",
      header: "Số điện thoại",
      width: 150,
      sortable: true,
    },
    {
      field: "position",
      header: "Chức vụ",
      width: 150,
      sortable: true,
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: EmployeeDto) => (
        <StatusTag
          severity={rowData.isDeleted ? "danger" : "success"}
          value={
            rowData.isDeleted
              ? enumData.STATUS_FILTER.INACTIVE.name
              : enumData.STATUS_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<EmployeeDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.DETAIL_EMPLOYEE.path.replace(
            ":id",
            record.id,
          ),
        ),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.EDIT_EMPLOYEE.path.replace(
            ":id",
            record.id,
          ),
        ),
    },

    {
      key: "deactivate",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: (record) => askConfirm(record, "deactivate"),
    },
    {
      key: "activate",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Kích hoạt",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: (record) => askConfirm(record, "activate"),
    },
  ];

  const confirmConfig: Record<ActionType, { title: string; message: string; confirmText: string }> =
    {
      deactivate: {
        title: "Xác nhận ngưng hoạt động",
        message: "Bạn có chắc chắn muốn ngưng hoạt động nhân viên này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt nhân viên này không?",
        confirmText: "Kích hoạt",
      },
    };

  const currentConfirm = actionType ? confirmConfig[actionType] : null;

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<EmployeeDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isLoadingIsDeleted}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không tìm thấy nhân viên nào"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total: total || 0,
          showTotal: true,
        }}
        onPageChange={handlePageChange}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <>
              <RowActions
                actions={[CommonActions.create(handleCreate)]}
                justify="start"
                gap="medium"
              />
            </>
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || "Bạn có chắc chắn muốn thực hiện hành động này?"}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={actionType === "deactivate" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
