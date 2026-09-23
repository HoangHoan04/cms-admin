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
import type { BranchDto, FilterBranchDto, PaginationDto } from "@/dto";
import { usePaginationBranch, useToggleBranchStatus } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { excelService } from "@/services/excel.service";
import { useToast } from "@/store/toastStore";
import { CirclePause, CirclePlay, Edit, Eye } from "lucide-react";
import { useRef, useState } from "react";
import AddBranchSheet from "./add";
import DetailBranchSheet from "./detail";
import EditBranchSheet from "./edit";

const branchExcelColumns = (companyOptions: any[] | undefined) => [
  { key: "code", header: "Mã chi nhánh", sampleValue: "CN001" },
  { key: "name", header: "Tên chi nhánh", sampleValue: "Chi nhánh Hà Nội" },
  {
    key: "companyCode",
    header: "Mã công ty",
    sampleValue: "CT001",
    exportFormatter: (_value: any, item: any) => {
      return (
        item.company?.code ||
        companyOptions?.find((c) => c.id === item.companyId)?.code ||
        item.companyId
      );
    },
  },
  { key: "address", header: "Địa chỉ", sampleValue: "123 Đường Láng, Hà Nội" },
  { key: "phone", header: "Số điện thoại", sampleValue: "0987654321" },
  { key: "email", header: "Email", sampleValue: "hanoi@antigravity.vn" },
  { key: "timezone", header: "Múi giờ", sampleValue: "Asia/Ho_Chi_Minh" },
];

const initFilter: FilterBranchDto = {
  code: "",
  name: "",
  address: "",
  phone: "",
  email: "",
  companyId: undefined,
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function BranchManagerPage() {
  const [filter, setFilter] = useState<FilterBranchDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterBranchDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<BranchDto[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<BranchDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleBranchStatus();

  const { data, isLoading, refetch, total } = usePaginationBranch(pagination);
  const { data: companyOptions } = useSelectBoxCompany();
  const { showToast } = useToast();

  const handleDownloadTemplate = () => {
    excelService.downloadTemplate(branchExcelColumns(companyOptions), "Mau_nhap_chi_nhanh");
  };

  const handleImportExcel = async () => {
    try {
      const file = await excelService.triggerImportDialog();
      if (!file) return;

      showToast({
        type: "info",
        message: "Đang tải tệp Excel lên hệ thống...",
        title: "Thông tin",
        timeout: 2000,
      });

      const formData = new FormData();
      formData.append("file", file);

      const res = await rootApiService.post<any>(API_ENDPOINTS.BRANCH.IMPORT_EXCEL, formData);

      showToast({
        type: "success",
        message: res.message || "Nhập Excel thành công",
        title: "Thành công",
        timeout: 5000,
      });

      refetch();
    } catch (error: any) {
      showToast({
        type: "error",
        message: error?.message || "Có lỗi xảy ra trong quá trình nhập Excel",
        title: "Lỗi",
        timeout: 5000,
      });
    }
  };

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      showToast({
        type: "error",
        message: "Không có dữ liệu để xuất.",
        title: "Lỗi",
        timeout: 3000,
      });
      return;
    }
    excelService.exportToExcel(data, branchExcelColumns(companyOptions), "Danh_sach_chi_nhanh");
  };

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterBranchDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: BranchDto, type: ActionType) => {
    setSelectedBranch(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedBranch || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedBranch.id, isDeleted: true });
        break;
      case "activate":
        await onToggleStatus({ id: selectedBranch.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedBranch(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "code",
      label: "Mã chi nhánh",
      type: "input",
      placeholder: "Nhập mã chi nhánh",
      col: 6,
    },
    {
      key: "name",
      label: "Tên chi nhánh",
      type: "input",
      placeholder: "Nhập tên chi nhánh",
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
      key: "address",
      label: "Địa chỉ",
      type: "input",
      placeholder: "Nhập địa chỉ",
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
      key: "email",
      label: "Email",
      type: "input",
      placeholder: "Nhập email",
      col: 6,
    },
    {
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_ISDELETED_FILTER || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<BranchDto>[] = [
    {
      field: "code",
      header: "Mã chi nhánh",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "name",
      header: "Tên chi nhánh",
      width: 200,
      sortable: true,
    },
    {
      field: "address",
      header: "Địa chỉ",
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
      field: "email",
      header: "Email",
      width: 200,
      sortable: true,
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: BranchDto) => (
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

  const rowActions: RowAction<BranchDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) => setDetailId(record.id),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      onClick: (record) => setEditId(record.id),
    },
    {
      key: "deactivate",
      icon: <CirclePause className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: (record) => askConfirm(record, "deactivate"),
    },
    {
      key: "activate",
      icon: <CirclePlay className="size-3.5" />,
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
        message: "Bạn có chắc chắn muốn ngưng hoạt động chi nhánh này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt chi nhánh này không?",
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

      <TableCustom<BranchDto>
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
        emptyText="Không tìm thấy chi nhánh nào"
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
              actions={[
                CommonActions.create(() => setOpenCreate(true)),
                CommonActions.uploadExcel(handleDownloadTemplate, handleImportExcel),
                CommonActions.exportExcel(handleExportExcel),
              ]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />

      <AddBranchSheet open={openCreate} onClose={() => setOpenCreate(false)} onSuccess={refetch} />

      {editId && (
        <EditBranchSheet
          open={!!editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
          id={editId}
        />
      )}

      {detailId && (
        <DetailBranchSheet open={!!detailId} onClose={() => setDetailId(null)} id={detailId} />
      )}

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
