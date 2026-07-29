import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { DeviceGroupSelectDto } from "@/dto";
import type { UpdateDeviceDto } from "@/dto/device.dto";
import { useDeviceDetail, useUpdateDevice } from "@/hooks/device";
import { useSelectBoxDeviceGroup } from "@/hooks/device-group";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function EditDevicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useDeviceDetail(id);
  const { onUpdateDevice, isLoading: isSaving } = useUpdateDevice();
  const { data: groupOptions } = useSelectBoxDeviceGroup();

  const [form, setForm] = useState<UpdateDeviceDto>({ id: id || "" });

  useEffect(() => {
    if (!data) return;
    setForm({
      id: data.id,
      name: data.name,
      description: data.description,
      screenLabel: data.screenLabel,
      screenType: data.screenType,
      orientation: data.orientation,
      timezone: data.timezone,
      language: data.language,
      defaultInterleave: data.defaultInterleave,
      emailAlertsEnabled: data.emailAlertsEnabled,
      alertEmails: data.alertEmails,
      isSupported: data.isSupported,
      isOutdoor: data.isOutdoor,
      customId: data.customId,
      groupId: data.groupId,
    });
  }, [data]);

  const setField = <K extends keyof UpdateDeviceDto>(key: K, value: UpdateDeviceDto[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateDevice(form);
    router.push(
      ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.DETAIL_DEVICE.path.replace(
        ":id",
        form.id,
      ),
    );
  };

  if (isLoading || !data) {
    return (
      <BaseView>
        <div className="flex items-center justify-center p-12">
          <Spinner className="size-8 text-primary" />
        </div>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <div className="flex items-center gap-3 mb-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-xl font-semibold">Chỉnh sửa thiết bị: {data.name}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thông tin cơ bản</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tên thiết bị</Label>
              <Input
                id="name"
                value={form.name || ""}
                onChange={(e) => setField("name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="screenLabel">Nhãn màn hình</Label>
              <Input
                id="screenLabel"
                value={form.screenLabel || ""}
                onChange={(e) => setField("screenLabel", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="screenType">Loại màn hình</Label>
              <Input
                id="screenType"
                value={form.screenType || ""}
                onChange={(e) => setField("screenType", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customId">ID tuỳ chỉnh</Label>
              <Input
                id="customId"
                value={form.customId || ""}
                onChange={(e) => setField("customId", e.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Mô tả</Label>
              <Textarea
                id="description"
                value={form.description || ""}
                onChange={(e) => setField("description", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Nhóm thiết bị</Label>
              <Combobox
                items={
                  groupOptions?.map((g) => ({
                    value: g.id,
                    label: g.name,
                  })) ?? []
                }
                value={groupOptions?.find((g) => g.id === form.groupId) ?? null}
                onValueChange={(item: DeviceGroupSelectDto | null) =>
                  setField("groupId", item?.id || undefined)
                }
                itemToStringLabel={(item: DeviceGroupSelectDto) => item.name}
                isItemEqualToValue={(a: DeviceGroupSelectDto, b: DeviceGroupSelectDto) =>
                  a.id === b.id
                }
              >
                <ComboboxInput placeholder="Chọn nhóm" showClear />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxCollection>
                      {(item: DeviceGroupSelectDto) => (
                        <ComboboxItem key={item.id} value={item}>
                          {item.name}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="space-y-2">
              <Label htmlFor="orientation">Hướng hiển thị</Label>
              <Combobox
                items={Object.values(enumData.ORIENTATIONS).map((o) => ({
                  value: o.value,
                  label: o.name,
                }))}
                value={
                  Object.values(enumData.ORIENTATIONS).find(
                    (item) => item.value === (form.orientation || "LANDSCAPE"),
                  ) ?? null
                }
                onValueChange={(
                  item: (typeof enumData.ORIENTATIONS)[keyof typeof enumData.ORIENTATIONS] | null,
                ) => setField("orientation", item?.value)}
                itemToStringLabel={(
                  item: (typeof enumData.ORIENTATIONS)[keyof typeof enumData.ORIENTATIONS],
                ) => item.name}
                isItemEqualToValue={(
                  a: (typeof enumData.ORIENTATIONS)[keyof typeof enumData.ORIENTATIONS],
                  b: (typeof enumData.ORIENTATIONS)[keyof typeof enumData.ORIENTATIONS],
                ) => a.value === b.value}
              >
                <ComboboxInput id="orientation" />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxCollection>
                      {(
                        item: (typeof enumData.ORIENTATIONS)[keyof typeof enumData.ORIENTATIONS],
                      ) => (
                        <ComboboxItem key={item.value} value={item}>
                          {item.name}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cấu hình CMS</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">Múi giờ</Label>
              <Input
                id="timezone"
                value={form.timezone || ""}
                onChange={(e) => setField("timezone", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Ngôn ngữ</Label>
              <Input
                id="language"
                value={form.language || ""}
                onChange={(e) => setField("language", e.target.value)}
              />
            </div>

            {(
              [
                ["defaultInterleave", "Mặc định xen kẽ"],
                ["emailAlertsEnabled", "Cảnh báo qua email"],
                ["isSupported", "Được hỗ trợ"],
                ["isOutdoor", "Ngoài trời"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between border rounded p-3">
                <Label htmlFor={key}>{label}</Label>
                <Switch id={key} checked={!!form[key]} onCheckedChange={(v) => setField(key, v)} />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button type="submit" disabled={isSaving}>
            <Save className="mr-2 size-4" />
            {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Hủy
          </Button>
        </div>
      </form>
    </BaseView>
  );
}
