import { enumData } from "@/common/enums";
import { EmptyState } from "@/components/common/EmptyState";
import { toOptions } from "@/components/common/OptionList";
import { devicePaths } from "@/components/device/paths";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormSection, type FormValues } from "@/components/layout/FormCustom";
import { Button } from "@/components/ui/button";
import type { UpdateDeviceDto } from "@/dto";
import { useDeviceDetail, useUpdateDevice } from "@/hooks/device";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import { MonitorOff } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

const TIMEZONES = ["Asia/Ho_Chi_Minh", "Asia/Bangkok", "Asia/Singapore", "Asia/Tokyo", "UTC"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const splitEmails = (text?: string) =>
  (text ?? "")
    .split(/[,;\s]+/)
    .map((e) => e.trim())
    .filter(Boolean);

export default function EditDevicePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: device, isLoading } = useDeviceDetail(id);
  const { data: groups } = useSelectBoxDeviceGroup();
  const { onUpdateDevice, isLoading: saving } = useUpdateDevice();

  if (isLoading) return <BaseView isLoading />;
  if (!device) {
    return (
      <BaseView>
        <EmptyState icon={MonitorOff} title="Không tìm thấy màn hình này">
          <Button variant="outline" asChild>
            <Link to={devicePaths.list}>Về danh sách</Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }

  const zones = [...new Set([device.timezone, ...TIMEZONES].filter(Boolean) as string[])];

  const sections = (values: FormValues): FormSection[] => [
    {
      title: "Thông tin",
      description: "Tên và vị trí giúp tìm nhanh khi giám sát.",
      fields: [
        {
          name: "name",
          label: "Tên thiết bị",
          type: "input",
          required: true,
          half: true,
          maxLength: 255,
        },
        { name: "customId", label: "ID tuỳ chỉnh", type: "input", half: true, maxLength: 100 },
        {
          name: "groupId",
          label: "Nhóm thiết bị",
          type: "select",
          placeholder: "Chưa vào nhóm nào",
          options: toOptions(groups),
        },
        { name: "description", label: "Mô tả", type: "textarea" },
      ],
    },
    {
      title: "Màn hình",
      description: "Quyết định cách nội dung hiển thị.",
      fields: [
        {
          name: "screenType",
          label: "Loại màn hình",
          type: "input",
          half: true,
          maxLength: 50,
          placeholder: "Ví dụ: LED trong nhà",
        },
        {
          name: "orientation",
          label: "Hướng hiển thị",
          type: "select",
          half: true,
          required: true,
          clearable: false,
          options: Object.values(enumData.ORIENTATIONS).map((o) => ({
            value: o.code,
            label: o.name,
          })),
        },
        {
          name: "timezone",
          label: "Múi giờ",
          type: "select",
          half: true,
          options: zones.map((z) => ({ value: z, label: z })),
        },
        {
          name: "isOutdoor",
          label: "Thiết bị ngoài trời",
          type: "switch",
          half: true,
        },
      ],
    },
    {
      title: "Phát và cảnh báo",
      description: "Áp dụng riêng cho màn hình này.",
      fields: [
        {
          name: "defaultInterleave",
          label: "Phát xen kẽ mặc định",
          type: "switch",
          hint: "Trộn các danh sách phát cùng mức ưu tiên.",
        },
        {
          name: "isSupported",
          label: "Được hỗ trợ kỹ thuật",
          type: "switch",
        },
        {
          name: "emailAlertsEnabled",
          label: "Cảnh báo qua email",
          type: "switch",
          hint: "Gửi email khi thiết bị gặp lỗi.",
        },
        ...(values.emailAlertsEnabled
          ? [
              {
                name: "alertEmails",
                label: "Email nhận cảnh báo",
                type: "input" as const,
                required: true,
                placeholder: "kythuat@congty.vn",
                hint: "Nhiều email cách nhau bằng dấu phẩy.",
                validate: (value: unknown) => {
                  const wrong = splitEmails(value as string).find((e) => !EMAIL.test(e));
                  return wrong ? `${wrong} chưa đúng định dạng email` : undefined;
                },
              },
            ]
          : []),
      ],
    },
  ];

  const submit = async (values: FormValues) => {
    await onUpdateDevice({
      ...(values as UpdateDeviceDto),
      id: device.id,
      // null để gỡ khỏi nhóm, undefined thì máy chủ giữ nguyên nhóm cũ
      groupId: values.groupId ?? null,
      alertEmails: splitEmails(values.alertEmails),
    });
    void navigate(devicePaths.detail(device.id));
  };

  return (
    <BaseView
      title="Chỉnh sửa"
      crumbs={[
        { label: "Màn hình", path: devicePaths.list },
        { label: device.name, path: devicePaths.detail(device.id) },
      ]}
      className="flex flex-col overflow-hidden"
    >
      <FormCustom
        sections={sections}
        initialValues={{
          name: device.name,
          customId: device.customId ?? "",
          groupId: device.groupId ?? undefined,
          description: device.description ?? "",
          screenType: device.screenType ?? "",
          orientation: device.orientation || "LANDSCAPE",
          timezone: device.timezone,
          isOutdoor: !!device.isOutdoor,
          defaultInterleave: !!device.defaultInterleave,
          isSupported: !!device.isSupported,
          emailAlertsEnabled: !!device.emailAlertsEnabled,
          alertEmails: device.alertEmails?.join(", ") ?? "",
        }}
        saving={saving}
        submitText="Lưu thay đổi"
        onCancel={() => navigate(devicePaths.detail(device.id))}
        onSubmit={submit}
      />
    </BaseView>
  );
}
