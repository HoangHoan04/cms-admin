import { formatTime, slotRanges } from "@/common/helpers";
import type { FormField, FormValues } from "@/components/layout/FormCustom";
import FormDialog from "@/components/layout/FormDialog";
import { DayTrack } from "@/components/schedule/DayTrack";
import { HourScale } from "@/components/schedule/HourScale";
import type { TimeSlotDto } from "@/dto";
import { useCreateTimeSlot, useUpdateTimeSlot } from "@/hooks/time-slot";

const fields: FormField[] = [
  {
    name: "name",
    label: "Tên khung giờ",
    type: "input",
    required: true,
    maxLength: 200,
    placeholder: "Ví dụ: Giờ cao điểm sáng",
  },
  {
    name: "range",
    label: "Khoảng giờ",
    type: "timeRange",
    required: true,
    hint: "Khung qua nửa đêm cần tách thành hai khung giờ.",
    validate: (value) => {
      const [from, to] = value as [string, string];
      return from < to ? undefined : "Giờ kết thúc phải sau giờ bắt đầu";
    },
  },
  {
    name: "track",
    label: "Trong ngày",
    type: "custom",
    render: ({ values }) => <RangeTrack range={values.range as [string, string] | undefined} />,
  },
  {
    name: "description",
    label: "Mô tả",
    type: "textarea",
    maxLength: 500,
    placeholder: "Không bắt buộc",
  },
];

function RangeTrack({ range: [from, to] = ["", ""] }: { range?: [string, string] }) {
  const ranges = from && to && from < to ? slotRanges({ startTime: from, endTime: to }) : [];
  return (
    <HourScale>
      <DayTrack
        size="sm"
        blocks={ranges.map(([start, end]) => ({
          key: String(start),
          label: "",
          start,
          end,
          tone: "now",
        }))}
      />
    </HourScale>
  );
}

export default function TimeSlotForm({
  timeSlot,
  onClose,
}: {
  timeSlot?: TimeSlotDto;
  onClose: () => void;
}) {
  const { onCreate, isLoading: creating } = useCreateTimeSlot();
  const { onUpdate, isLoading: updating } = useUpdateTimeSlot();

  const submit = async (values: FormValues) => {
    const [from, to] = values.range as [string, string];
    const body = {
      name: values.name.trim(),
      startTime: `${from}:00`,
      endTime: `${to}:00`,
      description: values.description?.trim() ?? "",
    };
    if (timeSlot) await onUpdate({ ...body, id: timeSlot.id });
    else await onCreate(body);
    onClose();
  };

  return (
    <FormDialog
      open
      onClose={onClose}
      title={timeSlot ? "Sửa khung giờ" : "Thêm khung giờ"}
      fields={fields}
      initialValues={
        timeSlot && {
          name: timeSlot.name,
          description: timeSlot.description ?? "",
          range: [formatTime(timeSlot.startTime), formatTime(timeSlot.endTime)],
        }
      }
      saving={creating || updating}
      submitText={timeSlot ? "Lưu thay đổi" : "Thêm khung giờ"}
      onSubmit={submit}
    />
  );
}
