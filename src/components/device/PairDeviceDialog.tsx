import { formatTimeAgo } from "@/common/helpers";
import { EmptyState } from "@/components/common/EmptyState";
import { toOptions } from "@/components/common/OptionList";
import type { FormField } from "@/components/layout/FormCustom";
import { FormCustom } from "@/components/layout/FormCustom";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import type { PairDeviceDto } from "@/dto";
import { useSelectBoxBranch } from "@/hooks/branch";
import { useDiscoverLocalDevices, usePairDevice } from "@/hooks/device";
import { cn } from "@/lib/utils";
import { RefreshCw, Wifi } from "lucide-react";
import { useState } from "react";
import { osIcon, osName } from "./osTypes";

export type PairMode = "code" | "discover";

const CODE_LENGTH = 6;

/** Kết nối một thiết bị đang hiện mã, nhập mã trực tiếp hoặc dò trong mạng trước */
export default function PairDeviceDialog({
  mode,
  onModeChange,
  onClose,
}: {
  mode: PairMode;
  onModeChange: (mode: PairMode) => void;
  onClose: () => void;
}) {
  const { data: branches, isLoading: loadingBranches } = useSelectBoxBranch();
  const { onPairDevice, isLoading } = usePairDevice();
  const discovering = mode === "discover";

  const fields: FormField[] = [
    {
      name: "code",
      label: "Mã trên màn hình",
      type: "custom",
      required: true,
      hint: "6 chữ số đang hiện trên màn hình cần kết nối.",
      validate: (value) =>
        String(value).length < CODE_LENGTH ? `Nhập đủ ${CODE_LENGTH} chữ số` : undefined,
      render: ({ value, onChange }) => (
        <InputOTP
          autoFocus={!discovering}
          maxLength={CODE_LENGTH}
          inputMode="numeric"
          pattern="^[0-9]+$"
          aria-label="Mã trên màn hình"
          value={(value as string | undefined) ?? ""}
          onChange={onChange}
        >
          <InputOTPGroup className="gap-2">
            {Array.from({ length: CODE_LENGTH }, (_, i) => (
              <InputOTPSlot
                key={i}
                index={i}
                className="h-12 w-11 rounded-md border border-line-strong text-xl font-semibold"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      ),
    },
    {
      name: "name",
      label: "Tên thiết bị",
      type: "input",
      required: true,
      maxLength: 255,
      placeholder: "Ví dụ: Sảnh chính",
    },
    {
      name: "branchId",
      label: "Chi nhánh",
      type: "select",
      required: true,
      options: toOptions(branches),
      loading: loadingBranches,
    },
  ];

  return (
    <Sheet open onOpenChange={(next) => !next && !isLoading && onClose()}>
      <SheetContent variant="modal" className="max-w-[500px]">
        <SheetHeader>
          <SheetTitle className="text-lg">
            {discovering ? "Dò thiết bị trong mạng" : "Kết nối thiết bị mới"}
          </SheetTitle>
        </SheetHeader>
        {discovering && <DiscoveredList />}
        <FormCustom
          fields={fields}
          saving={isLoading}
          submitText="Kết nối"
          onCancel={onClose}
          onSubmit={async (values) => {
            await onPairDevice(values as PairDeviceDto);
            onClose();
          }}
          footerStart={
            <Button
              type="button"
              variant="link"
              className="px-0"
              onClick={() => onModeChange(discovering ? "code" : "discover")}
            >
              {discovering ? "Tôi đã có mã" : "Dò trong mạng"}
            </Button>
          }
        />
      </SheetContent>
    </Sheet>
  );
}

function DiscoveredList() {
  const { data, isLoading, refetch } = useDiscoverLocalDevices(true);
  const [picked, setPicked] = useState<string>();

  return (
    <section className="border-b border-border px-5 py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {isLoading
            ? "Đang tìm thiết bị dùng chung mạng với bạn"
            : `Tìm thấy ${data.length} thiết bị đang hiện mã`}
        </p>
        <Button variant="outline" size="sm" disabled={isLoading} onClick={() => void refetch()}>
          {isLoading ? <Spinner /> : <RefreshCw />}
          Dò lại
        </Button>
      </div>
      {data.length ? (
        <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto p-px">
          {data.map((device) => {
            const Icon = osIcon(device.osType);
            const active = device.id === picked;
            return (
              <li key={device.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPicked(device.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left",
                    active
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-line-strong",
                  )}
                >
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {osName(device.osType) || "Thiết bị phát"}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      Hiện mã {formatTimeAgo(device.createdAt)}
                    </span>
                  </span>
                  <span className="text-xs font-medium text-brand-ink">
                    {active ? "Nhập mã ở dưới" : "Chọn"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        !isLoading && (
          <EmptyState
            icon={Wifi}
            title="Chưa thấy thiết bị nào"
            description="Kiểm tra thiết bị đã mở Ledio, đang hiện mã và dùng chung mạng với máy này."
            className="py-4"
          />
        )
      )}
    </section>
  );
}
