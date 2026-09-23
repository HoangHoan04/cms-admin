import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import type { CompanySelectDto, FilterRoleDto, PaginationDto } from "@/dto";
import type { RoleDto } from "@/dto/role.dto";
import { useSelectBoxCompany } from "@/hooks/company";
import {
  useCreateRole,
  usePaginationRole,
  useRoleDetail,
  useToggleRoleStatus,
  useUpdateRole,
} from "@/hooks/role";
import { useRouter } from "@/routes/hooks/use-router";
import { CheckCircle, Eye, Pencil, Trash2, UserPlus, X } from "lucide-react";
import { useRef, useState } from "react";

const initFilter: FilterRoleDto = {
  code: "",
  name: "",
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";
type ModalType = "create" | "edit" | "detail" | null;

export default function RoleListPage() {
  const [filter, setFilter] = useState<FilterRoleDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterRoleDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<RoleDto[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);
  const router = useRouter();

  const { onToggleStatus, isLoading: isToggling } = useToggleRoleStatus();
  const { onCreateRole, isLoading: isCreating } = useCreateRole();
  const { onUpdateRole, isLoading: isUpdating } = useUpdateRole();
  const { data: companyOptions, isLoading: isCompanySelectLoading } = useSelectBoxCompany();

  const { data, isLoading, refetch, total } = usePaginationRole(pagination);
  const { data: roleDetail, isLoading: isDetailLoading } = useRoleDetail(
    modalType === "detail" || modalType === "edit" ? selectedRole?.id : null,
  );

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterRoleDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: RoleDto, type: ActionType) => {
    setSelectedRole(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedRole || !actionType) return;
    await onToggleStatus({ id: selectedRole.id });
    await refetch();
    setSelectedRole(null);
    setActionType(null);
  };

  const openModal = (type: ModalType, record?: RoleDto) => {
    setSelectedRole(record || null);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedRole(null);
    setModalType(null);
  };

  const handleSubmitForm = async (values: any) => {
    if (modalType === "create") {
      await onCreateRole(values);
    } else if (modalType === "edit" && selectedRole) {
      await onUpdateRole({ id: selectedRole.id, ...values });
    }
    await refetch();
    closeModal();
  };

  const filterFields: FilterField[] = [
    {
      key: "code",
      label: "Mã vai trò",
      type: "input",
      placeholder: "Nhập mã vai trò",
      col: 6,
    },
    {
      key: "name",
      label: "Tên vai trò",
      type: "input",
      placeholder: "Nhập tên vai trò",
      col: 6,
    },
    {
      key: "isDeleted",
      label: "Trạng thái",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<RoleDto>[] = [
    {
      field: "code",
      header: "Mã vai trò",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "name",
      header: "Tên vai trò",
      width: 200,
      sortable: true,
    },
    {
      field: "isDeleted",
      header: "Trạng thái",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: RoleDto) => (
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

  const rowActions: RowAction<RoleDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) => openModal("detail", record),
    },
    {
      key: "edit",
      icon: <Pencil className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      visible: (record) => !record.isDeleted,
      onClick: (record) => openModal("edit", record),
    },
    {
      key: "addEmployee",
      icon: <UserPlus className="size-3.5" />,
      tooltip: "Thêm nhân viên",
      severity: "info",
      visible: (record) => !record.isDeleted,
      onClick: (record) =>
        router.push(
          ROUTES.MAIN.ROLE_MANAGER.children.ROLE_LIST.children.LIST_ROLE_EMPLOYEE.path.replace(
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
        message: "Bạn có chắc chắn muốn ngưng hoạt động vai trò này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt vai trò này không?",
        confirmText: "Kích hoạt",
      },
    };

  const currentConfirm = actionType ? confirmConfig[actionType] : null;

  const isFormLoading = isCreating || isUpdating;

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<RoleDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isToggling}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không tìm thấy vai trò nào"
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
            <RowActions
              actions={[CommonActions.create(() => openModal("create"))]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <Dialog
        open={modalType === "create" || modalType === "edit"}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>
              {modalType === "create" ? "Thêm vai trò" : "Chỉnh sửa vai trò"}
            </DialogTitle>
          </DialogHeader>
          {(() => {
            const isEdit = modalType === "edit";
            const iv =
              isEdit && roleDetail
                ? {
                    code: roleDetail.code,
                    name: roleDetail.name,
                    description: roleDetail.description,
                  }
                : { code: "", name: "", description: "" };
            const formFields: FormField[] = [
              {
                name: "companyId",
                label: "Công ty",
                type: "select",
                required: true,
                placeholder: "Chọn công ty",
                options: companyOptions?.map((item: CompanySelectDto) => ({
                  id: item.id,
                  name: item.name,
                  value: item.id,
                })),
                col: 24,
                loading: isCompanySelectLoading,
              },
              {
                name: "code",
                label: "Mã vai trò",
                type: "input",
                required: true,
                placeholder: "Nhập mã vai trò",
                col: 24,
                disabled: !!iv.code,
              },
              {
                name: "name",
                label: "Tên vai trò",
                type: "input",
                required: true,
                placeholder: "Nhập tên vai trò",
                col: 24,
              },
              {
                name: "description",
                label: "Mô tả",
                type: "textarea",
                placeholder: "Nhập mô tả",
                col: 24,
              },
            ];
            return isEdit && isDetailLoading ? (
              <div className="flex h-40 items-center justify-center">
                <Spinner className="size-8" />
              </div>
            ) : (
              <FormCustom
                key={isEdit ? selectedRole?.id : "create"}
                fields={formFields}
                initialValues={iv}
                loading={isFormLoading}
                onSubmit={handleSubmitForm}
                onCancel={closeModal}
                submitText={modalType === "create" ? "Thêm mới" : "Cập nhật"}
                cancelText="Hủy"
                showDivider={false}
              />
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog
        open={modalType === "detail"}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Chi tiết vai trò</DialogTitle>
          </DialogHeader>
          {(() => {
            if (isDetailLoading) {
              return (
                <div className="flex h-40 items-center justify-center">
                  <Spinner className="size-8" />
                </div>
              );
            }
            if (!roleDetail) {
              return (
                <div className="flex h-40 items-center justify-center text-muted-foreground">
                  Không tìm thấy thông tin
                </div>
              );
            }
            const viewItems = [
              { label: "Mã vai trò", value: roleDetail.code },
              { label: "Tên vai trò", value: roleDetail.name },
              { label: "Mô tả", value: roleDetail.description || "---" },
              { label: "Công ty", value: roleDetail.company?.name || "---" },
              {
                label: "Trạng thái",
                value: roleDetail.isDeleted ? "Ngưng hoạt động" : "Đang hoạt động",
              },
            ];
            return (
              <div className="py-4">
                <div className="space-y-4">
                  {viewItems.map((item) => (
                    <div key={item.label}>
                      <div className="text-sm text-muted-foreground">{item.label}</div>
                      <div className="mt-1 text-base font-medium">{item.value}</div>
                      <Separator className="mt-2" />
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end">
                  <Button variant="outline" onClick={closeModal}>
                    <X className="size-4" />
                    Đóng
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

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
