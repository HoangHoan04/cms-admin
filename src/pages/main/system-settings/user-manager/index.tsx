import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { PaginationDto } from "@/dto";
import type { FilterUserDto, UserDto } from "@/dto/user.dto";
import { useSelectBoxCompany } from "@/hooks/company";
import { usePaginationUser, useToggleUserStatus } from "@/hooks/user";

import { ActionConfirm, type ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { Eye, Lock, LockOpen } from "lucide-react";
import { useRef, useState } from "react";
import DetailUserSheet from "./detail";

const initFilter: FilterUserDto = {
  username: "",
  isDeleted: undefined,
};

type ActionType = "lock" | "unlock";

export default function UserManagerPage() {
  const [filter, setFilter] = useState<FilterUserDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterUserDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<UserDto[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const { data, isLoading, refetch, total } = usePaginationUser(pagination);
  const { data: companyOptions } = useSelectBoxCompany();
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleUserStatus();

  const confirmRef = useRef<ActionConfirmRef>(null);

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterUserDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: UserDto, type: ActionType) => {
    setSelectedUser(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedUser || !actionType) return;

    switch (actionType) {
      case "lock":
        await onToggleStatus({ id: selectedUser.id, isDeleted: true });
        break;
      case "unlock":
        await onToggleStatus({ id: selectedUser.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedUser(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "username",
      label: "Tên đăng nhập",
      type: "input",
      placeholder: "Nhập tên đăng nhập",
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
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER || {}).map((item) => ({
        id: item.value,
        name: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<UserDto>[] = [
    {
      field: "username",
      header: "Tên đăng nhập",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "fullName",
      header: "Họ tên",
      width: 180,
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
      field: "isAdmin",
      header: "Admin",
      width: 80,
      align: "center",
      body: (rowData: UserDto) =>
        rowData.isAdmin ? (
          <span className="text-yellow-500 font-bold">Yes</span>
        ) : (
          <span className="text-muted-foreground">No</span>
        ),
    },
    {
      field: "isDeleted",
      header: "Xóa mềm",
      width: 100,
      align: "center",
      body: (rowData: UserDto) => (
        <StatusTag
          severity={rowData.isDeleted ? "danger" : "success"}
          value={
            rowData.isDeleted
              ? enumData.STATUS_ISDELETED_FILTER.INACTIVE.name
              : enumData.STATUS_ISDELETED_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<UserDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) => setDetailId(record.id),
    },
    {
      key: "lock",
      icon: <Lock className="size-3.5" />,
      tooltip: "Khóa tài khoản",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: (record) => askConfirm(record, "lock"),
    },
    {
      key: "unlock",
      icon: <LockOpen className="size-3.5" />,
      tooltip: "Mở khóa tài khoản",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: (record) => askConfirm(record, "unlock"),
    },
  ];

  const confirmConfig: Record<ActionType, { title: string; message: string; confirmText: string }> =
    {
      lock: {
        title: "Xác nhận khóa tài khoản",
        message: "Bạn có chắc chắn muốn khóa tài khoản này không?",
        confirmText: "Khóa tài khoản",
      },
      unlock: {
        title: "Xác nhận mở khóa tài khoản",
        message: "Bạn có chắc chắn muốn mở khóa tài khoản này không?",
        confirmText: "Mở khóa tài khoản",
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

      <TableCustom<UserDto>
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
        emptyText="Không tìm thấy người dùng nào"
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
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      {detailId && (
        <DetailUserSheet open={!!detailId} onClose={() => setDetailId(null)} id={detailId} />
      )}

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || "Bạn có chắc chắn muốn thực hiện hành động này?"}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={actionType === "lock" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
