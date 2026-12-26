import { formatDate, formatDateTime } from "@/common/helpers";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Tone, toneDot } from "@/components/ui/status-tag";
import type { TableList } from "@/hooks/table-list";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import useDashboardStore, { type Density } from "@/store/dashboardStore";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  type LucideIcon,
  MoreHorizontal,
  RefreshCw,
  SearchX,
  ServerCrash,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Fragment, type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { usePageSlots } from "./pageSlots";

export interface TableColumn<T> {
  field: string;
  header: string;
  /** Độ rộng tối thiểu theo px. Bảng rộng hơn thì các cột giãn theo cùng tỉ lệ. */
  width?: number;
  align?: "left" | "center" | "right";
  type?: "date" | "datetime";
  mono?: boolean;
  /** Ẩn sẵn, người dùng bật lại trong nút tuỳ chọn cột */
  hidden?: boolean;
  body?: (row: T, index: number) => ReactNode;
}

export interface RowAction<T> {
  key: string;
  label: string;
  icon: LucideIcon;
  onClick: (row: T) => void;
  /** Hiện thành nút ngay trên dòng thay vì nằm trong menu */
  primary?: boolean | "ghost";
  destructive?: boolean;
  visible?: (row: T) => boolean;
  disabled?: (row: T) => boolean;
}

export interface BulkAction<T> {
  key: string;
  label: string;
  icon: LucideIcon;
  destructive?: boolean;
  /** Dòng đã chọn được bỏ chọn sau khi chạy xong */
  onClick: (rows: T[]) => unknown;
}

export interface TableGroup {
  key: string;
  name: string;
  tone?: Tone;
}

interface TableCustomProps<T> {
  /** Khoá lưu tuỳ chọn cột của bảng này */
  id?: string;
  data: T[];
  columns: TableColumn<T>[];
  /** Tên gọi của một dòng, ví dụ "màn hình" */
  unit: string;
  loading?: boolean;
  error?: unknown;
  onRefresh?: () => unknown;
  list?: Pick<
    TableList<never>,
    "clear" | "isFiltered" | "page" | "pageSize" | "setPage" | "setPageSize"
  >;
  total?: number;
  rowActions?: RowAction<T>[];
  rowActionsWidth?: number;
  bulkActions?: BulkAction<T>[];
  onRowClick?: (row: T) => void;
  isActiveRow?: (row: T) => boolean;
  groupBy?: { groups: TableGroup[]; keyOf: (row: T) => string };
  /** Hiện dạng lưới thẻ thay cho bảng. `menu` là nút thao tác của dòng. */
  card?: (row: T, menu: ReactNode) => ReactNode;
  /** Lớp chia cột của lưới thẻ */
  cardGridClassName?: string;
  empty?: { icon?: LucideIcon; title?: string; description?: ReactNode; action?: ReactNode };
  footnote?: ReactNode;
  /** `page`: bảng cao theo nội dung, dùng khi trang còn phần khác phía trên */
  scroll?: "self" | "page";
}

const rowHeight: Record<Density, string> = {
  compact: "h-9",
  normal: "h-[47px]",
  relaxed: "h-14",
};

const PAGE_SIZES = [10, 20, 50, 100];
const SKELETON_ROWS = 8;
const DEFAULT_WIDTH = 140;

const readHidden = (id: string | undefined): Record<string, boolean> => {
  if (!id) return {};
  try {
    return JSON.parse(localStorage.getItem(`table_hidden_${id}`) || "{}");
  } catch {
    return {};
  }
};

export default function TableCustom<T extends { id?: string }>({
  id,
  data,
  columns,
  unit,
  loading,
  error,
  onRefresh,
  list,
  total = data.length,
  rowActions = [],
  rowActionsWidth,
  bulkActions = [],
  onRowClick,
  isActiveRow,
  groupBy,
  card,
  cardGridClassName,
  empty,
  footnote,
  scroll = "self",
}: TableCustomProps<T>) {
  const slots = usePageSlots();
  const density = useDashboardStore((s) => s.settings.density);
  const [hiddenMap, setHiddenMap] = useState(() => readHidden(id));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const isHidden = (c: TableColumn<T>) => hiddenMap[c.field] ?? !!c.hidden;
  const visible = columns.filter((c) => !isHidden(c));
  const selectable = bulkActions.length > 0;
  // Chỉ tính các dòng đang hiện, vì trang khác hoặc bộ lọc khác đã thay dữ liệu
  const selected = data.filter((r) => r.id && selectedIds.includes(r.id));
  const hasPrimary = rowActions.some((a) => a.primary);
  const actionsWidth = rowActionsWidth ?? (hasPrimary ? 170 : 60);
  const minWidth =
    visible.reduce((sum, c) => sum + (c.width ?? DEFAULT_WIDTH), 0) +
    (selectable ? 52 : 0) +
    (rowActions.length ? actionsWidth : 0);
  const colSpan = visible.length + (selectable ? 1 : 0) + (rowActions.length ? 1 : 0);

  const toggleColumn = (field: string, hide: boolean) => {
    const next = { ...hiddenMap, [field]: hide };
    setHiddenMap(next);
    if (id) localStorage.setItem(`table_hidden_${id}`, JSON.stringify(next));
  };

  const runBulk = async (action: BulkAction<T>) => {
    setBusy(true);
    try {
      await action.onClick(selected);
      setSelectedIds([]);
    } catch {
      // Hook gọi API đã báo lỗi, giữ nguyên các dòng đang chọn
    } finally {
      setBusy(false);
    }
  };

  const options = (id || onRefresh) && (
    <TableOptions
      columns={columns}
      isHidden={isHidden}
      toggleColumn={toggleColumn}
      pageSize={list?.pageSize}
      setPageSize={list?.setPageSize}
      onRefresh={onRefresh}
    />
  );
  const optionsNode = options && slots?.toolbarEnd ? createPortal(options, slots.toolbarEnd) : null;

  if (!loading && !!error && !data.length) {
    return (
      <EmptyState
        icon={ServerCrash}
        title={`Không tải được danh sách ${unit}`}
        description="Máy chủ chưa phản hồi. Các màn hình vẫn phát nội dung đã tải về bình thường."
      >
        {onRefresh && (
          <Button onClick={() => void onRefresh()}>
            <RefreshCw />
            Thử lại
          </Button>
        )}
      </EmptyState>
    );
  }

  if (!loading && !data.length) {
    return (
      <>
        {optionsNode}
        {list?.isFiltered ? (
          <EmptyState
            icon={SearchX}
            title={`Không có ${unit} nào khớp bộ lọc`}
            description="Thử từ khoá khác hoặc bỏ bớt điều kiện lọc."
          >
            <Button variant="outline" onClick={list.clear}>
              Xoá bộ lọc
            </Button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={empty?.icon ?? Inbox}
            title={empty?.title ?? `Chưa có ${unit} nào`}
            description={empty?.description}
          >
            {empty?.action}
          </EmptyState>
        )}
      </>
    );
  }

  const renderRow = (row: T, index: number) => {
    const isSelected = !!row.id && selectedIds.includes(row.id);
    return (
      <tr
        key={row.id ?? index}
        aria-selected={selectable ? isSelected : undefined}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        className={cn(
          "group/row border-b border-border",
          rowHeight[density],
          onRowClick && "cursor-pointer",
          isSelected || isActiveRow?.(row) ? "bg-selected" : "hover:bg-surface-2",
        )}
      >
        {selectable && (
          <td className="pl-5" onClick={(e) => e.stopPropagation()}>
            <Checkbox
              aria-label="Chọn dòng"
              checked={isSelected}
              onCheckedChange={(on) =>
                setSelectedIds((prev) =>
                  on ? [...prev, row.id!] : prev.filter((rowId) => rowId !== row.id),
                )
              }
            />
          </td>
        )}
        {visible.map((c, i) => (
          <td
            key={c.field}
            className={cn(
              "truncate px-2.5 py-1",
              !selectable && i === 0 && "pl-5",
              !rowActions.length && i === visible.length - 1 && "pr-5",
              c.align === "center" && "text-center",
              c.align === "right" && "text-right tabular-nums",
              c.mono && "font-mono text-xs",
              i > 0 && "text-ink-2",
            )}
          >
            <Cell column={c} row={row} index={index} />
          </td>
        ))}
        {rowActions.length > 0 && (
          <td className="pr-4 pl-2" onClick={(e) => e.stopPropagation()}>
            <RowButtons actions={rowActions} row={row} />
          </td>
        )}
      </tr>
    );
  };

  if (card) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {optionsNode}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={cn("grid gap-3.5 p-5 pb-2", cardGridClassName)}>
            {loading
              ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                  <Skeleton key={i} className="h-48 rounded-lg" />
                ))
              : data.map((row, i) => (
                  <Fragment key={row.id ?? i}>
                    {card(row, <RowButtons actions={rowActions} row={row} />)}
                  </Fragment>
                ))}
          </div>
          {!loading && (
            <TableFooter
              unit={unit}
              shown={data.length}
              total={total}
              list={list}
              note={footnote}
            />
          )}
        </div>
      </div>
    );
  }

  const groups = groupBy?.groups
    .map((g) => ({ ...g, rows: data.filter((r) => groupBy.keyOf(r) === g.key) }))
    .filter((g) => g.rows.length);

  return (
    <div className={cn("flex flex-col", scroll === "self" && "min-h-0 flex-1")}>
      {optionsNode}
      <div className={cn("overflow-auto", scroll === "self" && "min-h-0 flex-1")}>
        <table className="w-full table-fixed border-collapse" style={{ minWidth }}>
          <colgroup>
            {selectable && <col style={{ width: 52 }} />}
            {visible.map((c) => (
              <col key={c.field} style={{ width: c.width ?? DEFAULT_WIDTH }} />
            ))}
            {rowActions.length > 0 && <col style={{ width: actionsWidth }} />}
          </colgroup>
          <thead className="sticky top-0 z-10">
            <tr className="h-[34px] bg-surface-2 text-xs text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]">
              {selectable && (
                <th className="pl-5 text-left">
                  <Checkbox
                    aria-label="Chọn cả trang"
                    checked={
                      !selected.length
                        ? false
                        : selected.length === data.length
                          ? true
                          : "indeterminate"
                    }
                    onCheckedChange={(on) =>
                      setSelectedIds(on === true ? data.flatMap((r) => r.id ?? []) : [])
                    }
                  />
                </th>
              )}
              {visible.map((c, i) => (
                <th
                  key={c.field}
                  className={cn(
                    "truncate px-2.5 text-left font-medium",
                    !selectable && i === 0 && "pl-5",
                    !rowActions.length && i === visible.length - 1 && "pr-5",
                    c.align === "center" && "text-center",
                    c.align === "right" && "text-right",
                  )}
                >
                  {c.header}
                </th>
              ))}
              {rowActions.length > 0 && (
                <th>
                  <span className="sr-only">Thao tác</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows columns={visible.length} extra={colSpan - visible.length} />
            ) : groups ? (
              groups.map((g) => {
                const isClosed = collapsed.includes(g.key);
                return (
                  <Fragment key={g.key}>
                    <tr className="h-9 border-b border-border bg-surface-2">
                      <td colSpan={colSpan} className="px-4">
                        <button
                          type="button"
                          aria-expanded={!isClosed}
                          onClick={() =>
                            setCollapsed((prev) =>
                              isClosed ? prev.filter((k) => k !== g.key) : [...prev, g.key],
                            )
                          }
                          className="flex items-center gap-2 font-semibold"
                        >
                          <ChevronDown
                            className={cn(
                              "size-3.5 text-muted-foreground transition-transform",
                              isClosed && "-rotate-90",
                            )}
                          />
                          {g.tone && (
                            <span className={cn("size-2 rounded-full", toneDot[g.tone])} />
                          )}
                          {g.name}
                          <span className="font-normal text-muted-foreground">{g.rows.length}</span>
                        </button>
                      </td>
                    </tr>
                    {!isClosed && g.rows.map(renderRow)}
                  </Fragment>
                );
              })
            ) : (
              data.map(renderRow)
            )}
          </tbody>
        </table>
        {!loading && (
          <TableFooter unit={unit} shown={data.length} total={total} list={list} note={footnote} />
        )}
      </div>
      {selected.length > 0 && (
        <BulkBar
          count={selected.length}
          actions={bulkActions}
          busy={busy}
          onRun={runBulk}
          onClear={() => setSelectedIds([])}
        />
      )}
    </div>
  );
}

function Cell<T>({ column, row, index }: { column: TableColumn<T>; row: T; index: number }) {
  if (column.body) return column.body(row, index);
  const value = (row as Record<string, unknown>)[column.field];
  if (value === undefined || value === null || value === "")
    return <span className="text-muted-foreground">Chưa có</span>;
  if (column.type === "date") return formatDate(value as string, "DD/MM/YYYY");
  if (column.type === "datetime") return formatDateTime(value as string, "DD/MM/YYYY HH:mm");
  return String(value);
}

function RowButtons<T>({ actions, row }: { actions: RowAction<T>[]; row: T }) {
  const usable = actions.filter((a) => a.visible?.(row) ?? true);
  const primary = usable.filter((a) => a.primary);
  const menu = usable.filter((a) => !a.primary);
  const safe = menu.filter((a) => !a.destructive);
  const danger = menu.filter((a) => a.destructive);

  const item = (a: RowAction<T>) => (
    <DropdownMenuItem
      key={a.key}
      variant={a.destructive ? "destructive" : "default"}
      disabled={a.disabled?.(row)}
      onSelect={() => a.onClick(row)}
    >
      <a.icon />
      {a.label}
    </DropdownMenuItem>
  );

  return (
    <div className="flex items-center justify-end gap-1.5">
      {primary.map((a) => (
        <Button
          key={a.key}
          size="sm"
          variant={
            a.primary === "ghost" ? "ghost" : a.destructive ? "destructive-outline" : "outline"
          }
          disabled={a.disabled?.(row)}
          onClick={() => a.onClick(row)}
        >
          {a.primary !== "ghost" && <a.icon />}
          {a.label}
        </Button>
      ))}
      {menu.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Thao tác khác">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {safe.map(item)}
            {safe.length > 0 && danger.length > 0 && <DropdownMenuSeparator />}
            {danger.map(item)}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

function SkeletonRows({ columns, extra }: { columns: number; extra: number }) {
  return Array.from({ length: SKELETON_ROWS }, (_, r) => (
    <tr key={r} className="h-[47px] border-b border-border">
      {Array.from({ length: columns }, (_, c) => (
        <td key={c} className={cn("px-2.5", c === 0 && "pl-5")}>
          <div
            className="h-2 animate-pulse rounded-full bg-muted"
            style={{ width: `${c === 0 ? 55 + ((r * 17) % 35) : 60}%` }}
          />
        </td>
      ))}
      {extra > 0 && <td colSpan={extra} />}
    </tr>
  ));
}

function TableFooter({
  unit,
  shown,
  total,
  list,
  note,
}: {
  unit: string;
  shown: number;
  total: number;
  list?: { page: number; pageSize: number; setPage: (page: number) => void };
  note?: ReactNode;
}) {
  const pages = list ? Math.max(1, Math.ceil(total / list.pageSize)) : 1;
  return (
    <div className="sticky left-0 flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs text-muted-foreground">
      <span>
        {shown < total ? `${shown} trên ${total}` : total} {unit}
        {note && <span className="ml-3">{note}</span>}
      </span>
      {list && pages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Trang trước"
            disabled={list.page <= 1}
            onClick={() => list.setPage(list.page - 1)}
          >
            <ChevronLeft />
          </Button>
          <span>
            Trang {list.page} trên {pages}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Trang sau"
            disabled={list.page >= pages}
            onClick={() => list.setPage(list.page + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}

function BulkBar<T>({
  count,
  actions,
  busy,
  onRun,
  onClear,
}: {
  count: number;
  actions: BulkAction<T>[];
  busy: boolean;
  onRun: (action: BulkAction<T>) => void;
  onClear: () => void;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Thao tác với các dòng đã chọn"
      className="absolute bottom-6 left-1/2 z-20 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-popover py-2 pr-2 pl-3.5 shadow-pop"
    >
      <span className="mr-1.5 font-medium">Đã chọn {count}</span>
      {actions.map((a) => (
        <Button
          key={a.key}
          size="sm"
          variant={a.destructive ? "destructive-outline" : "outline"}
          disabled={busy}
          onClick={() => onRun(a)}
        >
          <a.icon />
          {a.label}
        </Button>
      ))}
      <Button variant="ghost" size="icon-sm" aria-label="Bỏ chọn" onClick={onClear}>
        <X />
      </Button>
    </div>
  );
}

function TableOptions<T>({
  columns,
  isHidden,
  toggleColumn,
  pageSize,
  setPageSize,
  onRefresh,
}: {
  columns: TableColumn<T>[];
  isHidden: (c: TableColumn<T>) => boolean;
  toggleColumn: (field: string, hide: boolean) => void;
  pageSize?: number;
  setPageSize?: (size: number) => void;
  onRefresh?: () => unknown;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon-sm" aria-label="Tuỳ chọn hiển thị">
          <SlidersHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {onRefresh && (
          <>
            <DropdownMenuItem onSelect={() => void onRefresh()}>
              <RefreshCw />
              Làm mới
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuLabel>Cột hiển thị</DropdownMenuLabel>
        {columns.slice(1).map((c) => (
          <DropdownMenuCheckboxItem
            key={c.field}
            checked={!isHidden(c)}
            onCheckedChange={(on) => toggleColumn(c.field, !on)}
            onSelect={(e) => e.preventDefault()}
          >
            {c.header}
          </DropdownMenuCheckboxItem>
        ))}
        {pageSize && setPageSize && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Số dòng mỗi trang</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={String(pageSize)}
              onValueChange={(v) => setPageSize(Number(v))}
            >
              {PAGE_SIZES.map((size) => (
                <DropdownMenuRadioItem key={size} value={String(size)}>
                  {size}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
