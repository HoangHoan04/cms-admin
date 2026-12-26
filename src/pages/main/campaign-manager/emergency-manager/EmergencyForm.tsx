import type { PlaylistTargetType } from "@/common/enums";
import { Field } from "@/components/common/Field";
import { FormCustom, type FormField, type FormValues } from "@/components/layout/FormCustom";
import { InfoList } from "@/components/common/InfoList";
import { MediaThumb } from "@/components/media/MediaThumb";
import { targetRefId, useTargetFields } from "@/components/schedule/useTargetFields";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { CreateEmergencyBroadcastDto, EmergencyBroadcastDto, MediaSelectDto } from "@/dto";
import {
  useCreateEmergencyBroadcast,
  useUpdateEmergencyBroadcast,
} from "@/hooks/emergency-broadcast";
import { useSelectBoxMedia } from "@/hooks/media";
import { useTargetDeviceCount } from "@/hooks/overview";
import dayjs from "dayjs";
import { TriangleAlert } from "lucide-react";

const durationText = (from?: string, to?: string) => {
  const minutes = from && to ? dayjs(to).diff(from, "minute") : 0;
  if (minutes <= 0) return undefined;
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return [h && `${h} giờ`, m && `${m} phút`].filter(Boolean).join(" ");
};

export default function EmergencyForm({
  item,
  onClose,
}: {
  item?: EmergencyBroadcastDto;
  onClose: () => void;
}) {
  const { data: mediaList } = useSelectBoxMedia();
  const media = mediaList?.filter((m) => m.fileType === "IMAGE" || m.fileType === "VIDEO") ?? [];
  const countDevices = useTargetDeviceCount();
  const targetFields = useTargetFields({ typeLabel: "Phạm vi" });
  const { onCreate, isLoading: creating } = useCreateEmergencyBroadcast();
  const { onUpdate, isLoading: updating } = useUpdateEmergencyBroadcast();

  const fields = (values: FormValues): FormField[] => [
    ...targetFields(values),
    {
      name: "mediaId",
      label: "Media khẩn cấp",
      type: "select",
      required: true,
      clearable: false,
      options: media.map((m) => ({ value: m.id, label: m.name })),
      hint: "Ảnh hoặc video hiện toàn màn hình.",
    },
    {
      name: "message",
      label: "Chữ chạy",
      type: "textarea",
      maxLength: 2000,
      placeholder: "Dòng chữ chạy ở chân màn hình",
    },
    { name: "startsAt", label: "Bắt đầu", type: "dateTime", required: true },
    {
      name: "expiresAt",
      label: "Kết thúc",
      type: "dateTime",
      required: true,
      validate: (value) =>
        dayjs(value as string).isAfter(values.startsAt)
          ? undefined
          : "Giờ kết thúc phải sau giờ bắt đầu",
    },
    { name: "isActive", label: "Kích hoạt ngay sau khi lưu", type: "switch" },
  ];

  const submit = async (values: FormValues) => {
    const body = {
      targetType: values.targetType,
      targetRefId: values.targetRefId,
      mediaId: values.mediaId,
      message: values.message?.trim() ?? "",
      startsAt: values.startsAt,
      expiresAt: values.expiresAt,
      isActive: values.isActive,
    } as CreateEmergencyBroadcastDto;
    if (item) await onUpdate({ ...body, id: item.id });
    else await onCreate(body);
    onClose();
  };

  return (
    <Sheet open onOpenChange={(next) => !next && onClose()}>
      <SheetContent variant="modal" className="max-w-[820px]">
        <SheetHeader>
          <SheetTitle className="text-lg">
            {item ? "Sửa phát khẩn cấp" : "Phát khẩn cấp"}
          </SheetTitle>
        </SheetHeader>
        <FormCustom
          fields={fields}
          initialValues={{
            targetType: item?.targetType ?? "BRANCH",
            targetRefId: item && targetRefId(item),
            mediaId: item?.mediaId,
            message: item?.message ?? "",
            startsAt: item?.startsAt ?? dayjs().second(0).toISOString(),
            expiresAt: item?.expiresAt ?? dayjs().add(1, "hour").second(0).toISOString(),
            isActive: item?.isActive ?? true,
          }}
          saving={creating || updating}
          submitText={item ? "Lưu thay đổi" : "Phát khẩn cấp"}
          destructive={!item}
          onSubmit={submit}
          onCancel={onClose}
          aside={(values) => (
            <Preview
              media={media.find((m) => m.id === values.mediaId)}
              message={values.message}
              devices={
                values.targetType === "ALL" || values.targetRefId
                  ? countDevices(values.targetType as PlaylistTargetType, values.targetRefId)
                  : undefined
              }
              duration={durationText(values.startsAt, values.expiresAt)}
            />
          )}
        />
      </SheetContent>
    </Sheet>
  );
}

function Preview({
  media,
  message,
  devices,
  duration,
}: {
  media?: MediaSelectDto;
  message?: string;
  devices?: number;
  duration?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Field label="Xem trước trên màn hình">
        <div className="relative aspect-video overflow-hidden rounded-md bg-[#0b0d11]">
          {media && <MediaThumb media={media} width={720} className="size-full" />}
          {message && (
            <p className="absolute inset-x-0 bottom-0 truncate bg-[#B3261E] px-3 py-1.5 font-semibold text-white">
              {message}
            </p>
          )}
        </div>
      </Field>
      <InfoList
        items={[
          { label: "Màn hình nhận", value: devices !== undefined && `${devices} màn hình` },
          { label: "Thời gian phát", value: duration },
        ]}
      />
      <p className="flex gap-2 rounded-lg bg-bad-soft px-3 py-2.5 text-bad">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        Nội dung đang phát trên các màn hình này bị thay thế cho tới khi kết thúc.
      </p>
    </div>
  );
}
