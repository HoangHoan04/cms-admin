import { enumData, type OrientationType } from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormField, type FormRef } from "@/components/layout/FormCustom";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ZoneEditor } from "@/components/zone-editor/ZoneEditor";
import type { LayoutDto, ZoneDto } from "@/dto/layout.dto";
import type { ScreenResolutionSelectDto } from "@/dto/screen-resolution.dto";
import { useCreateLayout, useUpdateLayout } from "@/hooks/layout";
import { useSelectBoxScreenResolution } from "@/hooks/screen-resolution";
import { cn } from "@/lib/utils";
import { useRouter } from "@/routes/hooks";
import { Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

function getResolutionByValue(value: string, list?: ScreenResolutionSelectDto[]) {
  return (list || []).find((r) => r.value === value);
}

function getDefaultResolution(orientation: string, list?: ScreenResolutionSelectDto[]) {
  return (list || []).find((r) => r.orientation === orientation);
}

export default function AddLayoutPage({
  initData,
  isEdit = false,
  onCancel,
}: {
  initData?: LayoutDto;
  isEdit?: boolean;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const { onCreateLayout, isLoading: isCreating } = useCreateLayout();
  const { onUpdateLayout, isLoading: isUpdating } = useUpdateLayout();
  const formRef = useRef<FormRef>(null);

  const { data: resolutionList } = useSelectBoxScreenResolution();

  const initOrientation =
    initData?.orientation || (enumData.ORIENTATIONS.LANDSCAPE.value as OrientationType);
  const isLandscape = initOrientation === enumData.ORIENTATIONS.LANDSCAPE.value;
  const initW = (initData as any)?.width || (isLandscape ? 1920 : 1080);
  const initH = (initData as any)?.height || (isLandscape ? 1080 : 1920);
  const initResolution =
    getResolutionByValue(`${initW}x${initH}`, resolutionList) ||
    getDefaultResolution(initOrientation, resolutionList);

  const [orientation, setOrientation] = useState<OrientationType>(initOrientation);
  const [selectedResolution, setSelectedResolution] = useState<string>(
    initResolution?.value || `${initW}x${initH}`,
  );

  const availableResolutions = useMemo(
    () => (resolutionList || []).filter((r) => r.orientation === orientation),
    [resolutionList, orientation],
  );

  const currentRes =
    getResolutionByValue(selectedResolution, resolutionList) ||
    getDefaultResolution(orientation, resolutionList);

  useEffect(() => {
    if (initData?.orientation) {
      setOrientation(initData.orientation);
    }
  }, [initData]);

  const initialValues = useMemo(
    () => ({
      name: "",
      orientation: initOrientation,
      width: initW,
      height: initH,
      zonesJson: [
        {
          id: "1",
          label: "Vùng chính",
          x: 0,
          y: 0,
          width: 100,
          height: 100,
        },
      ],
      ...(initData || {}),
    }),
    [initData, initOrientation, initW, initH],
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: "name",
        label: "Tên layout",
        type: "input",
        required: true,
        placeholder: "Nhập tên layout",
        maxLength: 100,
        col: 24,
      },
      {
        name: "__resolution",
        label: "Kích thước màn hình",
        type: "custom",
        required: false,
        col: 24,
        render: () => (
          <div className="space-y-3">
            <RadioGroup
              value={orientation}
              onValueChange={(val) => {
                const o = val as OrientationType;
                setOrientation(o);
                const def = getDefaultResolution(o, resolutionList);
                setSelectedResolution(def?.value || "");
              }}
              className="flex gap-4"
            >
              {Object.values(enumData.ORIENTATIONS).map((o) => (
                <label
                  key={o.value}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-4 py-2 cursor-pointer transition-colors",
                    orientation === o.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30",
                  )}
                >
                  <RadioGroupItem value={o.value} />
                  <span className="text-sm font-medium">{o.name}</span>
                </label>
              ))}
            </RadioGroup>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {availableResolutions.map((res) => (
                <button
                  key={res.value}
                  type="button"
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-all cursor-pointer",
                    selectedResolution === res.value
                      ? "border-[#6C5CE7] bg-[#6C5CE7]/5 ring-1 ring-[#6C5CE7]"
                      : "border-border hover:border-muted-foreground/30",
                  )}
                  onClick={() => setSelectedResolution(res.value)}
                >
                  {selectedResolution === res.value && (
                    <Check className="absolute top-1 right-1 h-3 w-3 text-[#6C5CE7]" />
                  )}
                  <span className="text-xs font-medium">
                    {res.width} x {res.height}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {res.label.split(" - ").pop()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ),
      },
      {
        name: "zonesJson",
        label: "Danh sách vùng (zones)",
        type: "custom",
        required: true,
        col: 24,
        render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => (
          <ZoneEditor
            value={(value as ZoneDto[]) || []}
            orientation={orientation}
            screenWidth={currentRes?.width || 1920}
            screenHeight={currentRes?.height || 1080}
            onChange={(zones) => onChange(zones)}
          />
        ),
      },
    ],
    [orientation, selectedResolution, currentRes, resolutionList],
  );

  const handleSubmit = async (values: any) => {
    const res =
      getResolutionByValue(selectedResolution, resolutionList) ||
      getDefaultResolution(orientation, resolutionList);
    const payload = {
      ...values,
      orientation,
      width: res?.width || 1920,
      height: res?.height || 1080,
      zonesJson: (values.zonesJson || []).map((z: ZoneDto) => ({
        ...z,
        x: Number(z.x),
        y: Number(z.y),
        width: Number(z.width),
        height: Number(z.height),
      })),
    };
    if (isEdit && initData) {
      await onUpdateLayout({ id: initData.id, ...payload });
    } else {
      await onCreateLayout(payload);
    }
  };

  const goBack = () => {
    if (onCancel) onCancel();
    else router.back();
  };

  return (
    <BaseView>
      <FormCustom
        ref={formRef}
        title={isEdit ? "Chỉnh sửa Layout" : "Tạo Layout"}
        showDivider={true}
        fields={formFields}
        initialValues={initialValues}
        loading={isCreating || isUpdating}
        onSubmit={handleSubmit}
        onCancel={goBack}
        submitText="Lưu"
        cancelText="Hủy"
        gap="20px"
        gridColumns={24}
      />
    </BaseView>
  );
}
