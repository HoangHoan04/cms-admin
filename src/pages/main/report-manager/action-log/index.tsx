import { PersonCell } from "@/components/common/PersonAvatar";
import ActionLogDetail from "@/components/layout/ActionLogDetail";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import {
  ACTION_TYPES,
  getActionType,
  getLogSubject,
  LOG_SUBJECTS,
  toStatusOptions,
} from "@/config/status";
import type { ActionLogDto, ActionLogFilterDto } from "@/dto";
import { usePaginationActionLog } from "@/hooks/action-log";
import { useTableList } from "@/hooks/table-list";
import { Eye, History } from "lucide-react";
import { useMemo, useState } from "react";
import { type DateRange, rangeField } from "../useReportRange";

const filterFields: FilterField[] = [
  rangeField,
  {
    key: "createdByName",
    label: "Người thực hiện",
    type: "text",
    placeholder: "Nhập tên người thực hiện",
  },
  {
    key: "actionType",
    label: "Hành động",
    type: "select",
    options: toStatusOptions(ACTION_TYPES),
  },
  {
    key: "functionType",
    label: "Đối tượng",
    type: "select",
    options: LOG_SUBJECTS.map((s) => ({ value: s.code, label: s.name })),
  },
  { key: "description", label: "Mô tả", type: "search", placeholder: "Tìm trong mô tả" },
];

const columns: TableColumn<ActionLogDto>[] = [
  { field: "createdAt", header: "Thời gian", width: 140, type: "datetime" },
  {
    field: "createdByName",
    header: "Người thực hiện",
    width: 180,
    body: (row) => <PersonCell name={row.createdByName || "Hệ thống"} />,
  },
  {
    field: "actionType",
    header: "Hành động",
    width: 140,
    body: (row) => {
      const type = getActionType(row.actionType);
      return <StatusTag tone={type.tone} value={type.name} />;
    },
  },
  {
    field: "description",
    header: "Mô tả",
    width: 320,
    body: (row) => row.description || row.createdNote || "",
  },
  {
    field: "functionType",
    header: "Đối tượng",
    width: 140,
    body: (row) => getLogSubject(row.functionType),
  },
  { field: "ipAddress", header: "Địa chỉ IP", width: 130, mono: true, hidden: true },
];

export default function ActionLogPage() {
  const list = useTableList<ActionLogFilterDto & { range?: DateRange }>({});
  const params = useMemo(() => {
    const { range, ...where } = list.params.where ?? {};
    return {
      ...list.params,
      where: range ? { ...where, fromDate: range[0], toDate: range[1] } : where,
    };
  }, [list.params]);
  const { data, total, isLoading, error, refetch } = usePaginationActionLog(params);
  const [selected, setSelected] = useState<ActionLogDto | null>(null);

  return (
    <BaseView>
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="action-log"
        unit="thao tác"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={setSelected}
        rowActions={[
          { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setSelected(row) },
        ]}
        empty={{ icon: History, title: "Chưa có thao tác nào" }}
      />
      {selected && <ActionLogDetail log={selected} onClose={() => setSelected(null)} />}
    </BaseView>
  );
}
