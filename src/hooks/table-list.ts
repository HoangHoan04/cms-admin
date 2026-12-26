import type { PaginationDto } from "@/dto";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

export interface TableList<F extends object = Record<string, unknown>> {
  filter: F;
  setFilter: (patch: Partial<F>) => void;
  clear: () => void;
  /** Bộ lọc đang khác với mặc định của trang */
  isFiltered: boolean;
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  /** Tham số gửi thẳng cho API phân trang */
  params: PaginationDto<F>;
}

const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const compact = <F extends object>(filter: F) =>
  Object.fromEntries(Object.entries(filter).filter(([, v]) => !isEmpty(v))) as F;

/**
 * Trạng thái lọc và phân trang của một danh sách.
 * `urlKeys` là các bộ lọc có thể đặt sẵn từ đường dẫn, ví dụ `?status=ERROR`.
 */
export function useTableList<F extends object>(
  defaults: F,
  urlKeys: (keyof F & string)[] = [],
  initialPageSize = 20,
): TableList<F> {
  const [searchParams] = useSearchParams();
  const fromUrl = urlKeys.map((k) => searchParams.get(k) ?? "").join("|");

  const initial = () => {
    const filter = { ...defaults };
    urlKeys.forEach((k) => {
      const value = searchParams.get(k);
      if (value) Object.assign(filter, { [k]: value });
    });
    return filter;
  };

  const [state, setState] = useState(() => ({ fromUrl, filter: initial(), page: 1 }));
  const [pageSize, setSize] = useState(initialPageSize);

  // Người dùng có thể bấm một liên kết khác dẫn tới chính trang này
  if (state.fromUrl !== fromUrl) setState({ fromUrl, filter: initial(), page: 1 });

  const { filter, page } = state;
  const params = useMemo(
    () => ({ skip: (page - 1) * pageSize, take: pageSize, where: compact(filter) }),
    [filter, page, pageSize],
  );

  return {
    filter,
    setFilter: (patch) =>
      setState((s) => ({ ...s, page: 1, filter: { ...s.filter, ...patch } })),
    clear: () => setState((s) => ({ ...s, page: 1, filter: {} as F })),
    isFiltered: Object.entries(compact(filter)).some(
      ([k, v]) => JSON.stringify(v) !== JSON.stringify(defaults[k as keyof F]),
    ),
    page,
    pageSize,
    setPage: (next) => setState((s) => ({ ...s, page: next })),
    setPageSize: (size) => {
      setSize(size);
      setState((s) => ({ ...s, page: 1 }));
    },
    params,
  };
}
