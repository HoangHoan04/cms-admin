import { toOptions } from "@/components/common/OptionList";
import { PersonCell } from "@/components/common/PersonAvatar";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { FilterUserDto, UserDto } from "@/dto";
import { useSelectBoxCompany } from "@/hooks/company";
import { useTableList } from "@/hooks/table-list";
import { usePaginationUser, useToggleUserStatus } from "@/hooks/user";
import { useUser } from "@/store/authStore";
import { CircleUser, Lock, LockOpen, ShieldCheck } from "lucide-react";
import { useState } from "react";
import UserDetailPanel from "./detail";

const columns: TableColumn<UserDto>[] = [
  {
    field: "username",
    header: "Tài khoản",
    width: 220,
    body: (row) => <PersonCell name={row.fullName || row.username} sub={row.username} />,
  },
  { field: "email", header: "Email", width: 220 },
  { field: "phone", header: "Số điện thoại", width: 130, hidden: true },
  {
    field: "isAdmin",
    header: "Quyền",
    width: 150,
    body: (row) =>
      row.isAdmin ? (
        <span className="flex items-center gap-2 text-foreground">
          <ShieldCheck className="size-4 text-brand-ink" />
          Quản trị viên
        </span>
      ) : (
        "Người dùng"
      ),
  },
  { field: "lastLoginAt", header: "Đăng nhập cuối", width: 150, type: "datetime" },
  {
    field: "isDeleted",
    header: "Trạng thái",
    width: 120,
    body: (row) => (
      <StatusTag
        tone={row.isDeleted ? "bad" : "ok"}
        icon={row.isDeleted ? <Lock /> : undefined}
        value={row.isDeleted ? "Đã khoá" : "Đang mở"}
      />
    ),
  },
];

export default function UserManagerPage() {
  const confirm = useConfirm();
  const me = useUser();
  const list = useTableList<FilterUserDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationUser(list.params);
  const { data: companies } = useSelectBoxCompany();
  const { onToggleStatus } = useToggleUserStatus();
  const [detailId, setDetailId] = useState<string | null>(null);

  const filterFields: FilterField[] = [
    {
      key: "username",
      label: "Tên đăng nhập",
      type: "search",
      placeholder: "Tìm tên đăng nhập",
    },
    { key: "companyId", label: "Công ty", type: "select", options: toOptions(companies) },
    {
      key: "isDeleted",
      label: "Trạng thái",
      type: "select",
      options: [
        { value: false, label: "Đang mở" },
        { value: true, label: "Đã khoá" },
      ],
    },
  ];

  const toggleLock = (row: UserDto) => {
    const lock = !row.isDeleted;
    const name = row.fullName || row.username;
    confirm({
      title: lock ? `Khoá tài khoản ${name}?` : `Mở khoá tài khoản ${name}?`,
      message: lock
        ? "Người này sẽ không đăng nhập được cho tới khi bạn mở khoá."
        : "Người này sẽ đăng nhập lại được bằng mật khẩu cũ.",
      confirmText: lock ? "Khoá" : "Mở khoá",
      destructive: lock,
      onConfirm: async () => {
        await onToggleStatus({ id: row.id, isDeleted: lock });
        setDetailId(null);
      },
    });
  };

  return (
    <BaseView>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="user"
        unit="người dùng"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        isActiveRow={(row) => row.id === detailId}
        rowActionsWidth={130}
        rowActions={[
          {
            key: "lock",
            label: "Khoá",
            icon: Lock,
            primary: true,
            visible: (row) => !row.isDeleted && row.id !== me?.id,
            onClick: toggleLock,
          },
          {
            key: "unlock",
            label: "Mở khoá",
            icon: LockOpen,
            primary: true,
            visible: (row) => row.isDeleted,
            onClick: toggleLock,
          },
        ]}
        empty={{
          icon: CircleUser,
          description: "Tài khoản được tạo tự động khi bạn thêm nhân viên.",
        }}
      />
      {detailId && (
        <UserDetailPanel
          id={detailId}
          onClose={() => setDetailId(null)}
          onToggleLock={toggleLock}
        />
      )}
    </BaseView>
  );
}
