import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { InfoList } from "@/components/common/InfoList";
import { type Option, OptionList } from "@/components/common/OptionList";
import { DeviceStatusTag } from "@/components/device/DeviceStatusTag";
import { osIcon } from "@/components/device/osTypes";
import { devicePaths } from "@/components/device/paths";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { DeviceDto, DeviceGroupDto } from "@/dto";
import { useUpdateDevice } from "@/hooks/device";
import { useAllDevices } from "@/hooks/overview";
import { Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function DeviceGroupPanel({
  group,
  onClose,
  onEdit,
  onToggle,
}: {
  group: DeviceGroupDto;
  onClose: () => void;
  onEdit: () => void;
  onToggle: () => unknown;
}) {
  return (
    <DetailPanel
      open
      onClose={onClose}
      title={group.name}
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: (
            <>
              <InfoList
                items={[
                  { label: "Mã nhóm", value: group.code, mono: true },
                  { label: "Mô tả", value: group.description },
                  { label: "Chi nhánh", value: group.branch?.name },
                  {
                    label: "Hoạt động",
                    value: (
                      <span className="flex items-center gap-2">
                        <ActiveSwitch
                          active={!group.isDeleted}
                          name={`nhóm ${group.name}`}
                          onToggle={onToggle}
                        />
                        {group.isDeleted ? "Đã tắt" : "Đang bật"}
                      </span>
                    ),
                  },
                ]}
              />
              <GroupDevices group={group} />
            </>
          ),
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: <ActionLog functionType="DeviceGroupEntity" functionId={group.id} />,
        },
      ]}
      footer={
        !group.isDeleted && (
          <Button variant="outline" onClick={onEdit}>
            <Pencil />
            Chỉnh sửa
          </Button>
        )
      }
    />
  );
}

function GroupDevices({ group }: { group: DeviceGroupDto }) {
  const { data: devices } = useAllDevices();
  const { onUpdateDevice, isLoading } = useUpdateDevice();
  const [open, setOpen] = useState(false);
  const members = devices.filter((d) => d.groupId === group.id);

  const setGroup = (device: Pick<DeviceDto, "id">, groupId: string | null) =>
    void onUpdateDevice({ id: device.id, groupId }).catch(() => undefined);

  const options: Option[] = devices
    .filter((d) => d.groupId !== group.id)
    .map((d) => ({
      value: d.id,
      label: d.name,
      description: d.deviceGroup?.name ? `Đang ở nhóm ${d.deviceGroup.name}` : d.branch?.name,
    }));

  return (
    <section className="mt-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Màn hình trong nhóm, {members.length}</h3>
        {!group.isDeleted && (
          <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
              <Button variant="link" size="sm" className="px-0" disabled={isLoading}>
                <Plus />
                Thêm màn hình
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 p-1">
              <OptionList
                label="Màn hình"
                options={options}
                value={undefined}
                onChange={(id) => {
                  setGroup({ id: String(id) }, group.id);
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        )}
      </div>
      {members.length ? (
        <ul className="mt-1 divide-y divide-border">
          {members.map((d) => {
            const Icon = osIcon(d.osType);
            return (
              <li key={d.id} className="flex h-11 items-center gap-2.5">
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <Link
                  to={devicePaths.detail(d.id)}
                  className="min-w-0 flex-1 truncate font-medium hover:underline"
                >
                  {d.name}
                </Link>
                <span className="text-xs text-muted-foreground">{d.branch?.name}</span>
                <DeviceStatusTag status={d.status} />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={isLoading}
                  aria-label={`Bỏ ${d.name} khỏi nhóm`}
                  onClick={() => setGroup(d, null)}
                >
                  <X />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">Nhóm này chưa có màn hình nào.</p>
      )}
    </section>
  );
}
