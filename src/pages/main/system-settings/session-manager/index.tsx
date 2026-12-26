import { EmptyState } from "@/components/common/EmptyState";
import { PersonCell } from "@/components/common/PersonAvatar";
import BaseView from "@/components/layout/BaseView";
import { useConfirm } from "@/components/layout/confirm";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import FormDialog from "@/components/layout/FormDialog";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import type { FilterSessionDto, LoginSessionDto } from "@/dto";
import { useTableList } from "@/hooks/table-list";
import {
  useCleanTokens,
  useLockDevice,
  usePaginationSessions,
  useRevokeSession,
  useUnlockDevice,
  useVerifySessionManagerPassword,
} from "@/hooks/user-session";
import { sessionManagerCache } from "@/utils";
import { Eraser, Lock, LockOpen, LogOut, MapPin, MonitorSmartphone } from "lucide-react";
import { useState } from "react";

const known = (value?: string) => (value && value !== "Unknown" ? value : "");

const clientOf = (row: LoginSessionDto) =>
  [
    known(row.browser) || known(row.note),
    [known(row.clientType), known(row.osVersion)].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ") || "Không xác định";

const locationOf = (row: LoginSessionDto) =>
  row.loginLocation || [row.city, row.region, row.country].filter(Boolean).join(", ");

const filterFields: FilterField[] = [
  { key: "username", label: "Tên đăng nhập", type: "search", placeholder: "Tìm tên đăng nhập" },
  { key: "ipAddress", label: "Địa chỉ IP", type: "text", placeholder: "Nhập IP" },
  { key: "clientType", label: "Hệ điều hành", type: "text", placeholder: "Windows, Android" },
  { key: "city", label: "Thành phố", type: "text", placeholder: "Nhập thành phố" },
  { key: "country", label: "Quốc gia", type: "text", placeholder: "Nhập quốc gia" },
  {
    key: "isBlocked",
    label: "Trạng thái",
    type: "select",
    options: [
      { value: false, label: "Hoạt động" },
      { value: true, label: "Đã khoá" },
    ],
  },
];

const columns: TableColumn<LoginSessionDto>[] = [
  {
    field: "username",
    header: "Người dùng",
    width: 200,
    body: (row) => <PersonCell name={row.fullName || row.username} sub={row.username} />,
  },
  { field: "browser", header: "Trình duyệt, máy", width: 190, body: clientOf },
  {
    field: "loginLocation",
    header: "Vị trí",
    width: 190,
    body: (row) => (
      <span className="flex items-center gap-2">
        <MapPin className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{locationOf(row) || "Không rõ"}</span>
      </span>
    ),
  },
  { field: "ipAddress", header: "Địa chỉ IP", width: 130, mono: true },
  { field: "isp", header: "Nhà mạng", width: 160, hidden: true },
  { field: "createdAt", header: "Đăng nhập lúc", width: 140, type: "datetime" },
  { field: "lastActiveAt", header: "Hoạt động cuối", width: 140, type: "datetime", hidden: true },
  {
    field: "isBlocked",
    header: "Trạng thái",
    width: 110,
    body: (row) => {
      if (row.isBlocked) return <StatusTag tone="bad" value="Đã khoá" />;
      if (row.isCurrentSession) return <StatusTag tone="brand" value="Đang dùng" />;
      return <StatusTag tone="ok" value="Hoạt động" />;
    },
  },
];

export default function SessionManagerPage() {
  const [unlocked, setUnlocked] = useState(() => !!sessionManagerCache.get());
  const [asking, setAsking] = useState(!unlocked);
  const { verifyPassword, isLoading: verifying } = useVerifySessionManagerPassword();

  if (unlocked) {
    return (
      <SessionList
        onLock={() => {
          sessionManagerCache.clear();
          setUnlocked(false);
        }}
      />
    );
  }

  return (
    <BaseView>
      <EmptyState
        icon={Lock}
        title="Trang này đang khoá"
        description="Nhập mật khẩu quản trị hệ thống để xem các phiên đăng nhập."
      >
        <Button onClick={() => setAsking(true)}>Nhập mật khẩu</Button>
      </EmptyState>
      <FormDialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Xác thực để xem phiên đăng nhập"
        submitText="Tiếp tục"
        saving={verifying}
        fields={[
          {
            name: "password",
            label: "Mật khẩu quản trị hệ thống",
            type: "password",
            required: true,
            placeholder: "Nhập mật khẩu",
            hint: "Trang này chứa vị trí và địa chỉ IP của người dùng nên cần xác thực thêm một lần.",
          },
        ]}
        onSubmit={async (values) => {
          await verifyPassword({ password: values.password as string });
          setAsking(false);
          setUnlocked(true);
        }}
      />
    </BaseView>
  );
}

function SessionList({ onLock }: { onLock: () => void }) {
  const confirm = useConfirm();
  const list = useTableList<FilterSessionDto>({});
  const { data, total, isLoading, error, refetch } = usePaginationSessions(list.params);
  const { revokeSession } = useRevokeSession();
  const { lockDevice } = useLockDevice();
  const { unlockDevice } = useUnlockDevice();
  const { cleanTokens, isLoading: cleaning } = useCleanTokens();

  return (
    <BaseView
      actions={
        <>
          <Button variant="outline" disabled={cleaning} onClick={() => void cleanTokens()}>
            <Eraser />
            Dọn phiên cũ
          </Button>
          <Button variant="outline" onClick={onLock}>
            <Lock />
            Khoá trang này
          </Button>
        </>
      }
    >
      <FilterCustom fields={filterFields} list={list} />
      <TableCustom
        id="session"
        unit="phiên"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        rowActionsWidth={200}
        rowActions={[
          {
            key: "revoke",
            label: "Thu hồi",
            icon: LogOut,
            primary: true,
            visible: (row) => !row.isCurrentSession && !row.isBlocked,
            onClick: (row) =>
              confirm({
                title: `Thu hồi phiên của ${row.fullName || row.username}?`,
                message: "Người này bị đăng xuất ngay trên máy đó, nhưng vẫn đăng nhập lại được.",
                confirmText: "Thu hồi",
                destructive: true,
                onConfirm: () => revokeSession(row.id),
              }),
          },
          {
            key: "lock",
            label: "Khoá máy",
            icon: Lock,
            primary: true,
            destructive: true,
            visible: (row) => !!row.canLockDevice && !row.isBlocked,
            onClick: (row) =>
              confirm({
                title: "Khoá máy này?",
                message:
                  "Mọi phiên trên máy bị đăng xuất và không ai đăng nhập được từ máy này cho tới khi mở khoá.",
                confirmText: "Khoá máy",
                destructive: true,
                onConfirm: () => lockDevice({ tokenId: row.tokenId, sessionId: row.id }),
              }),
          },
          {
            key: "unlock",
            label: "Mở khoá",
            icon: LockOpen,
            primary: true,
            visible: (row) => !!row.tokenId && row.isBlocked,
            onClick: (row) =>
              confirm({
                title: "Mở khoá máy này?",
                message: "Người dùng sẽ đăng nhập lại được từ máy này.",
                confirmText: "Mở khoá",
                onConfirm: () => unlockDevice({ tokenId: row.tokenId! }),
              }),
          },
        ]}
        empty={{ icon: MonitorSmartphone }}
        footnote="Vị trí được suy ra từ địa chỉ IP nên chỉ gần đúng. Địa chỉ trong mạng nội bộ không có vị trí."
      />
    </BaseView>
  );
}
