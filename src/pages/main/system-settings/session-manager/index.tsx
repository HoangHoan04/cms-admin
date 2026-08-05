import BaseView from "@/components/layout/BaseView";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { ActionConfirm, type ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import type { FilterSessionDto, LoginSessionDto, PaginationDto } from "@/dto";
import {
  useCleanTokens,
  useLockDevice,
  usePaginationSessions,
  useRevokeSession,
  useUnlockDevice,
  useVerifySessionManagerPassword,
} from "@/hooks/user-session";
import { sessionManagerCache } from "@/utils";
import { Ban, Eye, Lock, LockOpen, LogOut, ShieldAlert } from "lucide-react";
import { useRef, useState } from "react";

const initFilter: FilterSessionDto = {
  username: "",
  clientType: "",
  ipAddress: "",
  city: "",
  country: "",
  loginLocation: "",
};

const deviceTypeLabel: Record<string, string> = {
  desktop: "Máy tính",
  mobile: "Di động",
  tablet: "Máy tính bảng",
  unknown: "Không xác định",
};

type ActionType = "revoke" | "lock" | "unlock";

export default function SessionManagerPage() {
  const [isUnlocked, setIsUnlocked] = useState(() => !!sessionManagerCache.get());
  const [password, setPassword] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(!sessionManagerCache.get());

  const [filter, setFilter] = useState<FilterSessionDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterSessionDto>>({
    skip: 0,
    take: 10,
    where: initFilter,
  });
  const [selectedSession, setSelectedSession] = useState<LoginSessionDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const confirmRef = useRef<ActionConfirmRef>(null);

  const { verifyPassword, isLoading: isVerifying } = useVerifySessionManagerPassword();
  const { data, isLoading, refetch, total } = usePaginationSessions(pagination, isUnlocked);
  const { revokeSession, isLoading: isRevoking } = useRevokeSession();
  const { lockDevice, isLoading: isLocking } = useLockDevice();
  const { unlockDevice, isLoading: isUnlocking } = useUnlockDevice();
  const { cleanTokens, isLoading: isCleaning } = useCleanTokens();

  const handleVerifyPassword = async () => {
    if (!password.trim()) return;
    await verifyPassword({ password });
    setIsUnlocked(true);
    setShowPasswordDialog(false);
    setPassword("");
    refetch();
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
    setFilter(newFilters as FilterSessionDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const askConfirm = (record: LoginSessionDto, type: ActionType) => {
    setSelectedSession(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selectedSession || !actionType) return;

    switch (actionType) {
      case "revoke":
        await revokeSession(selectedSession.id);
        break;
      case "lock":
        await lockDevice({
          tokenId: selectedSession.tokenId,
          sessionId: selectedSession.id,
        });
        break;
      case "unlock":
        if (selectedSession.tokenId) {
          await unlockDevice({ tokenId: selectedSession.tokenId });
        }
        break;
    }

    await refetch();
    setSelectedSession(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "username",
      label: "Tên đăng nhập",
      type: "input",
      placeholder: "Nhập tên đăng nhập",
      col: 4,
    },
    {
      key: "loginLocation",
      label: "Nơi đăng nhập",
      type: "input",
      placeholder: "Thành phố, quốc gia...",
      col: 4,
    },
    {
      key: "ipAddress",
      label: "Địa chỉ IP",
      type: "input",
      placeholder: "Nhập IP",
      col: 4,
    },
    {
      key: "city",
      label: "Thành phố",
      type: "input",
      placeholder: "Nhập thành phố",
      col: 4,
    },
    {
      key: "country",
      label: "Quốc gia",
      type: "input",
      placeholder: "Nhập quốc gia",
      col: 4,
    },
    {
      key: "clientType",
      label: "Hệ điều hành",
      type: "input",
      placeholder: "Windows, MacOS...",
      col: 4,
    },
    {
      key: "isBlocked",
      label: "Trạng thái thiết bị",
      type: "select",
      placeholder: "Tất cả",
      options: [
        { name: "Đang hoạt động", value: false },
        { name: "Đã khóa", value: true },
      ],
      col: 4,
    },
  ];

  const columns: TableColumn<LoginSessionDto>[] = [
    {
      field: "username",
      header: "Tài khoản",
      width: 120,
      frozen: true,
    },
    {
      field: "fullName",
      header: "Họ tên",
      width: 150,
    },
    {
      field: "email",
      header: "Email",
      width: 180,
    },
    {
      field: "companyName",
      header: "Công ty",
      width: 140,
    },
    {
      field: "loginLocation",
      header: "Nơi đăng nhập",
      width: 200,
      body: (row) => row.loginLocation || [row.city, row.region, row.country].filter(Boolean).join(", ") || "—",
    },
    {
      field: "ipAddress",
      header: "IP",
      width: 130,
    },
    {
      field: "isp",
      header: "Nhà mạng",
      width: 160,
    },
    {
      field: "clientType",
      header: "Hệ điều hành",
      width: 110,
      body: (row) =>
        row.osVersion && row.osVersion !== "Unknown"
          ? `${row.clientType} ${row.osVersion}`
          : row.clientType || "—",
    },
    {
      field: "browser",
      header: "Trình duyệt",
      width: 130,
      body: (row) =>
        row.browserVersion && row.browserVersion !== "Unknown"
          ? `${row.browser || row.note || "—"} ${row.browserVersion}`
          : row.browser || row.note || "—",
    },
    {
      field: "deviceType",
      header: "Loại thiết bị",
      width: 110,
      body: (row) => deviceTypeLabel[row.deviceType || "unknown"] || row.deviceType || "—",
    },
    {
      field: "timezone",
      header: "Múi giờ",
      width: 130,
    },
    {
      field: "createdAt",
      header: "Đăng nhập lúc",
      width: 170,
      body: (row) => (row.createdAt ? new Date(row.createdAt).toLocaleString("vi-VN") : "—"),
    },
    {
      field: "lastActiveAt",
      header: "Hoạt động cuối",
      width: 170,
      body: (row) =>
        row.lastActiveAt ? new Date(row.lastActiveAt).toLocaleString("vi-VN") : "—",
    },
    {
      field: "tokenId",
      header: "Mã thiết bị",
      width: 120,
      body: (row) => (row.tokenId ? `${row.tokenId.slice(0, 8)}...` : "—"),
    },
    {
      field: "isBlocked",
      header: "Trạng thái",
      width: 110,
      align: "center",
      body: (row) => (
        <StatusTag
          severity={row.isBlocked ? "danger" : "success"}
          value={row.isBlocked ? "Đã khóa" : "Hoạt động"}
        />
      ),
    },
    {
      field: "isCurrentSession",
      header: "Phiên hiện tại",
      width: 110,
      align: "center",
      body: (row) =>
        row.isCurrentSession ? (
          <span className="text-emerald-500 font-medium text-xs">Đang dùng</span>
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        ),
    },
  ];

  const rowActions: RowAction<LoginSessionDto>[] = [
    {
      key: "revoke",
      icon: <LogOut className="size-3.5" />,
      tooltip: "Thu hồi phiên",
      severity: "warning",
      visible: (record) => !record.isCurrentSession && !record.isBlocked,
      onClick: (record) => askConfirm(record, "revoke"),
    },
    {
      key: "lock",
      icon: <Lock className="size-3.5" />,
      tooltip: "Khóa thiết bị",
      severity: "danger",
      visible: (record) => !!record.canLockDevice && !record.isBlocked,
      onClick: (record) => askConfirm(record, "lock"),
    },
    {
      key: "unlock",
      icon: <LockOpen className="size-3.5" />,
      tooltip: "Mở khóa thiết bị",
      severity: "success",
      visible: (record) => !!record.tokenId && record.isBlocked,
      onClick: (record) => askConfirm(record, "unlock"),
    },
  ];

  const confirmConfig: Record<ActionType, { title: string; message: string; confirmText: string }> =
    {
      revoke: {
        title: "Thu hồi phiên đăng nhập",
        message: "Phiên đăng nhập này sẽ bị đăng xuất ngay lập tức. Tiếp tục?",
        confirmText: "Thu hồi phiên",
      },
      lock: {
        title: "Khóa thiết bị",
        message:
          "Thiết bị này sẽ không thể đăng nhập lại. Tất cả phiên đang hoạt động trên thiết bị sẽ bị thu hồi.",
        confirmText: "Khóa thiết bị",
      },
      unlock: {
        title: "Mở khóa thiết bị",
        message: "Thiết bị này sẽ được phép đăng nhập lại.",
        confirmText: "Mở khóa",
      },
    };

  const currentConfirm = actionType ? confirmConfig[actionType] : null;

  if (!isUnlocked) {
    return (
      <BaseView>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <ShieldAlert className="size-12 text-amber-500" />
          <p className="text-muted-foreground text-center max-w-md">
            Trang quản lý phiên đăng nhập yêu cầu mật khẩu quản trị hệ thống để truy cập.
          </p>
          <Button onClick={() => setShowPasswordDialog(true)}>Nhập mật khẩu truy cập</Button>
        </div>

        <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Xác thực quản lý phiên</DialogTitle>
              <DialogDescription>
                Nhập mật khẩu quản trị hệ thống (SYSADMIN_PASSWORD) để truy cập trang này.
              </DialogDescription>
            </DialogHeader>
            <Input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyPassword()}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>
                Hủy
              </Button>
              <Button onClick={handleVerifyPassword} disabled={isVerifying || !password.trim()}>
                {isVerifying ? "Đang xác thực..." : "Xác nhận"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
          <Ban className="size-4 shrink-0" />
          <span>
            Dữ liệu vị trí lấy từ IP thực tế qua ip-api.com. IP local (::1) sẽ hiển thị là mạng nội
            bộ.
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            sessionManagerCache.clear();
            setIsUnlocked(false);
            setShowPasswordDialog(true);
          }}
        >
          Đổi phiên quản lý
        </Button>
      </div>

      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <TableCustom<LoginSessionDto>
        data={data || []}
        columns={columns}
        loading={isLoading || isRevoking || isLocking || isUnlocking || isCleaning}
        rowActions={rowActions}
        stripedRows={true}
        showGridlines={true}
        scrollable={true}
        emptyText="Không có phiên đăng nhập nào"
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
          rightContent: (
            <Button variant="outline" size="sm" onClick={() => cleanTokens()} disabled={isCleaning}>
              <Eye className="size-3.5 mr-1.5" />
              Dọn phiên lỗi
            </Button>
          ),
        }}
      />

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || "Bạn có chắc chắn muốn thực hiện hành động này?"}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={actionType === "lock" || actionType === "revoke" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
