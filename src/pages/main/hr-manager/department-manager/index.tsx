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
import type { DepartmentDto, FilterDepartmentDto, PaginationDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useSelectBoxCompany } from "@/hooks/company";
import {
  usePaginationDepartment,
  useSelectBoxDepartment,
  useToggleDepartmentStatus,
} from "@/hooks/department";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { excelService } from "@/services/excel.service";
import { useToast } from "@/store/toastStore";

import { CirclePause, CirclePlay, Edit, Eye } from "lucide-react";
import { useRef, useState } from "react";
import AddDepartmentSheet from "./add";
import DetailDepartmentSheet from "./detail";
import EditDepartmentSheet from "./edit";

const departmentExcelColumns = (
  companyOptions: any[] | undefined,
  branchOptions: any[] | undefined,
  departmentOptions: any[] | undefined,
) => [
  { key: "code", header: "Mã phòng ban", sampleValue: "PB001" },
  { key: "name", header: "Tên phòng ban", sampleValue: "Phòng Công nghệ thông tin" },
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
  {
    key: "branchCode",
    header: "Mã chi nhánh",
    sampleValue: "CN001",
    exportFormatter: (_value: any, item: any) => {
      return (
        item.branch?.code ||
        branchOptions?.find((b) => b.id === item.branchId)?.code ||
        item.branchId
      );
    },
  },
  {
    key: "parentDepartmentCode",
    header: "Mã phòng ban cha",
    sampleValue: "",
    exportFormatter: (_value: any, item: any) => {
      return (
        departmentOptions?.find((d) => d.id === item.parentDepartmentId)?.code ||
        item.parentDepartmentId ||
        ""
      );
    },
  },
  {
    key: "description",
    header: "Mô tả",
    sampleValue: "Phát triển phần mềm và vận hành hệ thống CNTT",
  },
];

const initFilter: FilterDepartmentDto = {
  code: "",
  name: "",
  isDeleted: undefined,
};

type ActionType = "deactivate" | "activate";

export default function DepartmentManagerPage() {
  const [filter, setFilter] = useState<FilterDepartmentDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterDepartmentDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedRows, setSelectedRows] = useState<DepartmentDto[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { onToggleStatus, isLoading: isLoadingIsDeleted } = useToggleDepartmentStatus();

  const { data, isLoading, refetch, total } = usePaginationDepartment(pagination);

  const { data: companyOptions } = useSelectBoxCompany();
  const { data: branchOptions } = useSelectBoxBranch();
  const { data: departmentOptions } = useSelectBoxDepartment();
  const { showToast } = useToast();

  const handleDownloadTemplate = () => {
    excelService.downloadTemplate(
      departmentExcelColumns(companyOptions, branchOptions, departmentOptions),
      "Mau_nhap_phong_ban",
    );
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

      const res = await rootApiService.post<any>(API_ENDPOINTS.DEPARTMENT.IMPORT_EXCEL, formData);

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
    excelService.exportToExcel(
      data,
      departmentExcelColumns(companyOptions, branchOptions, departmentOptions),
      "Danh_sach_phong_ban",
    );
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
    setFilter(newFilters as FilterDepartmentDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: DepartmentDto, type: ActionType) => {
    setSelectedDepartment(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedDepartment || !actionType) return;

    switch (actionType) {
      case "deactivate":
        await onToggleStatus({ id: selectedDepartment.id, isDeleted: true });
        break;
      case "activate":
        await onToggleStatus({ id: selectedDepartment.id, isDeleted: false });
        break;
    }

    await refetch();
    setSelectedDepartment(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "code",
      label: "Mã phòng ban",
      type: "input",
      placeholder: "Nhập mã phòng ban",
      col: 6,
    },
    {
      key: "name",
      label: "Tên phòng ban",
      type: "input",
      placeholder: "Nhập tên phòng ban",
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

  const columns: TableColumn<DepartmentDto>[] = [
    {
      field: "code",
      header: "Mã phòng ban",
      width: 150,
      sortable: true,
      frozen: true,
    },
    {
      field: "name",
      header: "Tên phòng ban",
      width: 200,
      sortable: true,
    },
    {
      field: "company",
      header: "Công ty",
      width: 200,
      sortable: true,
      body: (rowData: DepartmentDto) => rowData.company?.name || "N/A",
    },
    {
      field: "branch",
      header: "Chi nhánh",
      width: 200,
      sortable: true,
      body: (rowData: DepartmentDto) => rowData.branch?.name || "N/A",
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 150,
      align: "center",
      type: "tag",
      body: (rowData: DepartmentDto) => (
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

  const rowActions: RowAction<DepartmentDto>[] = [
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
        message: "Bạn có chắc chắn muốn ngưng hoạt động phòng ban này không?",
        confirmText: "Ngưng hoạt động",
      },
      activate: {
        title: "Xác nhận kích hoạt",
        message: "Bạn có chắc chắn muốn kích hoạt phòng ban này không?",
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

      <TableCustom<DepartmentDto>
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
        emptyText="Không tìm thấy phòng ban nào"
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

      <AddDepartmentSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={refetch}
      />

      {editId && (
        <EditDepartmentSheet
          open={!!editId}
          onClose={() => setEditId(null)}
          onSuccess={refetch}
          id={editId}
        />
      )}

      {detailId && (
        <DetailDepartmentSheet open={!!detailId} onClose={() => setDetailId(null)} id={detailId} />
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
