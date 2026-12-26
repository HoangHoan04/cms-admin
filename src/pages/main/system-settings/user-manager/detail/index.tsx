import { formatDateTime } from "@/common/helpers";
import { InfoList } from "@/components/common/InfoList";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import { RoleBadges } from "@/components/common/RoleBadges";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import type { UserDto } from "@/dto";
import { useUserDetail } from "@/hooks/user";
import { Lock, LockOpen } from "lucide-react";

export default function UserDetailPanel({
  id,
  onClose,
  onToggleLock,
}: {
  id: string;
  onClose: () => void;
  onToggleLock: (user: UserDto) => void;
}) {
  const { data, isLoading } = useUserDetail(id);
  const name = data?.fullName || data?.username;

  return (
    <DetailPanel
      open
      onClose={onClose}
      title="Người dùng"
      loading={isLoading}
      notFound={!data && "Không tìm thấy người dùng này"}
      header={
        <div className="flex items-center gap-3.5">
          <PersonAvatar name={name} className="size-11 text-base" />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{name}</p>
            <p className="truncate text-muted-foreground">{data?.username}</p>
          </div>
        </div>
      }
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: (
            <div className="flex flex-col gap-5">
              <InfoList
                items={[
                  { label: "Email", value: data?.email },
                  { label: "Số điện thoại", value: data?.phone },
                  {
                    label: "Nhân viên liên kết",
                    value:
                      data?.employee && `${data.employee.code}, ${data.employee.fullName}`,
                  },
                  {
                    label: "Đăng nhập cuối",
                    value: data?.lastLoginAt
                      ? formatDateTime(data.lastLoginAt, "DD/MM/YYYY HH:mm")
                      : "Chưa đăng nhập",
                  },
                  { label: "Quyền quản trị", value: data?.isAdmin ? "Có" : "Không" },
                  {
                    label: "Trạng thái",
                    value: (
                      <StatusTag
                        tone={data?.isDeleted ? "bad" : "ok"}
                        value={data?.isDeleted ? "Đã khoá" : "Đang mở"}
                      />
                    ),
                  },
                ]}
              />
              {data?.employeeId && (
                <section>
                  <h3 className="mb-2 font-semibold">Vai trò được gán</h3>
                  <RoleBadges employeeId={data.employeeId} />
                </section>
              )}
            </div>
          ),
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: <ActionLog functionType="UserEntity" functionId={id} />,
        },
      ]}
      footer={
        data && (
          <Button
            variant={data.isDeleted ? "outline" : "destructive-outline"}
            onClick={() => onToggleLock(data)}
          >
            {data.isDeleted ? <LockOpen /> : <Lock />}
            {data.isDeleted ? "Mở khoá tài khoản" : "Khoá tài khoản"}
          </Button>
        )
      }
    />
  );
}
