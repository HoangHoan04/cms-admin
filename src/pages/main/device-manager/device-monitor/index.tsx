import { ROUTES } from "@/common/constants";
import { formatTime, formatTimeAgo, matchesText } from "@/common/helpers";
import { EmptyState } from "@/components/common/EmptyState";
import { toOptions } from "@/components/common/OptionList";
import { Segmented } from "@/components/common/Segmented";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { osName } from "@/components/device/osTypes";
import BaseView from "@/components/layout/BaseView";
import { FilterChip, SearchBox } from "@/components/layout/FilterCustom";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toneDot } from "@/components/ui/status-tag";
import { DEVICE_STATUSES } from "@/config/status";
import type { DeviceDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useAllDevices } from "@/hooks/overview";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import { LayoutGrid, List, MapPin, MonitorOff, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeviceCard from "./DeviceCard";

const listPath = ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.path;
const NO_BRANCH = "Chưa gán chi nhánh";

const columns: TableColumn<DeviceDto>[] = [
  { field: "name", header: "Màn hình", width: 200 },
  { field: "branch", header: "Chi nhánh", width: 140, body: (d) => d.branch?.name },
  {
    field: "status",
    header: "Trạng thái",
    width: 130,
    body: (d) => <DeviceStatusTag status={d.status} />,
  },
  {
    field: "currentLayoutName",
    header: "Bố cục đang phát",
    width: 160,
  },
  { field: "osType", header: "Hệ điều hành", width: 120, body: (d) => osName(d.osType) },
  { field: "ipAddress", header: "Địa chỉ IP", width: 130, mono: true },
  {
    field: "lastPingAt",
    header: "Nhịp gần nhất",
    width: 130,
    body: (d) => formatTimeAgo(d.lastPingAt),
  },
];

export default function DeviceMonitorPage() {
  const navigate = useNavigate();
  const { data, isLoading, isFetching, error, refetch, dataUpdatedAt } = useAllDevices();
  const { data: branches } = useSelectBoxBranch();
  const [view, setView] = useState<"grid" | "table">("grid");
  const [status, setStatus] = useState<string>();
  const [branchId, setBranchId] = useState<string>();
  const [query, setQuery] = useState("");
  // Các nhãn "8 giây trước" tính lại theo nhịp này
  useNow(10_000);

  const inScope = data.filter(
    (d) =>
      (!branchId || d.branchId === branchId) &&
      matchesText(query, d.name, d.deviceCode, d.ipAddress),
  );
  const devices = status ? inScope.filter((d) => d.status === status) : inScope;

  const groups = new Map<string, DeviceDto[]>();
  devices.forEach((d) => {
    const name = d.branch?.name ?? NO_BRANCH;
    groups.set(name, [...(groups.get(name) ?? []), d]);
  });
  const branchNames = [...groups.keys()].sort((a, b) => a.localeCompare(b, "vi"));

  const clear = () => {
    setStatus(undefined);
    setBranchId(undefined);
    setQuery("");
  };

  const chips = [
    { code: undefined, name: "Tất cả", tone: undefined, count: inScope.length },
    ...DEVICE_STATUSES.map((s) => ({
      ...s,
      count: inScope.filter((d) => d.status === s.code).length,
    })),
  ];

  return (
    <BaseView
      className="bg-surface-2"
      meta={
        dataUpdatedAt > 0 && (
          <span className="text-xs text-muted-foreground max-md:hidden">
            Tự cập nhật, lần cuối {formatTime(new Date(dataUpdatedAt), "HH:mm:ss")}
          </span>
        )
      }
      actions={
        <>
          <Segmented
            label="Kiểu xem"
            value={view}
            onChange={setView}
            options={[
              {
                value: "grid",
                label: (
                  <>
                    <LayoutGrid />
                    Lưới
                  </>
                ),
              },
              {
                value: "table",
                label: (
                  <>
                    <List />
                    Bảng
                  </>
                ),
              },
            ]}
          />
          <Button variant="outline" size="icon" aria-label="Làm mới" onClick={() => void refetch()}>
            <RefreshCw className={cn(isFetching && "animate-spin")} />
          </Button>
        </>
      }
    >
      <div className="sticky top-0 z-10 flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-background px-5 py-2">
        {chips.map((c) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={status === c.code}
            onClick={() => setStatus(c.code)}
            className={cn(
              "flex h-7 items-center gap-1.5 rounded-md border px-2.5 font-medium",
              status === c.code
                ? "border-primary bg-brand-soft text-brand-ink"
                : "border-border text-ink-2 hover:bg-surface-2",
            )}
          >
            {c.tone && <span className={cn("size-1.5 rounded-full", toneDot[c.tone])} />}
            {c.name} <span className="tabular-nums">{c.count}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 max-sm:w-full">
          <FilterChip
            field={{
              key: "branch",
              label: "Chi nhánh",
              type: "select",
              options: toOptions(branches),
            }}
            value={branchId}
            onChange={(v) => setBranchId(v as string | undefined)}
          />
          <SearchBox value={query} placeholder="Tìm tên, mã, IP" onChange={setQuery} />
        </div>
      </div>

      {view === "table" || error ? (
        <div className="flex min-h-0 flex-1 flex-col bg-background">
          <TableCustom
            unit="màn hình"
            data={devices}
            columns={columns}
            loading={isLoading}
            error={error}
            onRefresh={refetch}
            onRowClick={(d) => navigate(`${listPath}/detail/${d.id}`)}
            empty={{ icon: MonitorOff }}
          />
        </div>
      ) : isLoading ? (
        <div className={gridClass}>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-lg" />
          ))}
        </div>
      ) : !devices.length ? (
        <EmptyState
          icon={MonitorOff}
          title={data.length ? "Không có màn hình nào khớp" : "Chưa có màn hình nào"}
          description={
            data.length
              ? "Thử đổi trạng thái, chi nhánh hoặc từ khoá."
              : "Kết nối thiết bị đầu tiên để theo dõi tại đây."
          }
        >
          {data.length ? (
            <Button variant="outline" onClick={clear}>
              Xoá bộ lọc
            </Button>
          ) : (
            <Button onClick={() => navigate(`${listPath}?pair=1`)}>Kết nối thiết bị</Button>
          )}
        </EmptyState>
      ) : (
        branchNames.map((name) => {
          const list = groups.get(name)!;
          return (
            <section key={name}>
              <h2 className="flex items-center gap-2 px-5 pt-4 font-semibold">
                <MapPin className="size-4 text-muted-foreground" />
                {name}
                <span className="text-xs font-normal text-muted-foreground">
                  {list.filter((d) => d.status === "ONLINE").length} trên {list.length} đang trực
                  tuyến
                </span>
              </h2>
              <div className={gridClass}>
                {list.map((d) => (
                  <DeviceCard key={d.id} device={d} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </BaseView>
  );
}

const gridClass = "grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4 px-5 py-3";
