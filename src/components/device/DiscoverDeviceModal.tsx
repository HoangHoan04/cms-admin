import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSelectBoxBranch } from "@/hooks/branch";
import { usePairDevice, useDiscoverLocalDevices } from "@/hooks/device";
import { Wifi, Loader2, ArrowLeft } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

export function DiscoverDeviceModal({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedDeviceOs, setSelectedDeviceOs] = useState<string>("");

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [branchId, setBranchId] = useState("");

  const { onPairDevice, isLoading } = usePairDevice();
  const { data: branchOptions, isLoading: isBranchLoading } = useSelectBoxBranch();
  
  // Trigger scan when modal opens on Step 1
  const { data: localDevices, isLoading: isScanning, refetch: refetchLocal } =
    useDiscoverLocalDevices(open && step === 1);

  useEffect(() => {
    if (!open) {
      setStep(1);
      setSelectedDeviceOs("");
      setCode("");
      setName("");
      setBranchId("");
    }
  }, [open]);

  const branchItems: { value: string; label: string }[] = useMemo(
    () =>
      branchOptions?.map((branch) => ({
        value: branch.id,
        label: branch.name,
      })) ?? [],
    [branchOptions],
  );

  const selectedBranch = branchItems.find((item) => item.value === branchId) ?? null;

  const handleSelectDevice = (osType: string) => {
    setSelectedDeviceOs(osType || "Player");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !branchId || !name) return;

    await onPairDevice({ code, branchId, name });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline">
            <Wifi className="mr-2 size-4 text-emerald-500" />
            Dò tìm thiết bị qua Wi-Fi
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {step === 2 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 mr-1"
                onClick={() => setStep(1)}
                disabled={isLoading}
              >
                <ArrowLeft className="size-4" />
              </Button>
            )}
            {step === 1 ? "Dò tìm thiết bị Wi-Fi" : `Ghép nối thiết bị ${selectedDeviceOs}`}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Tìm các màn hình quảng cáo đang chạy cùng mạng Wi-Fi với bạn để kết nối nhanh."
              : "Nhập thông tin tên, chi nhánh và mã OTP hiển thị trên màn hình tivi để bắt đầu."}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="py-4 grid gap-4">
            <div className="flex items-center justify-between border-b border-zinc-805 pb-2">
              <span className="text-xs text-zinc-400">
                Mạng: Cùng địa chỉ IP công cộng (NAT)
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() => refetchLocal()}
                disabled={isScanning}
              >
                {isScanning && <Loader2 className="mr-2 size-3 animate-spin" />}
                {isScanning ? "Đang quét..." : "Quét lại"}
              </Button>
            </div>

            {isScanning ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Loader2 className="size-8 text-emerald-500 animate-spin" />
                <span className="text-sm text-zinc-400">Đang dò tìm thiết bị trong Wi-Fi...</span>
              </div>
            ) : !localDevices || localDevices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
                <Wifi className="size-8 text-zinc-600" />
                <span className="text-sm font-medium text-zinc-400">Không tìm thấy thiết bị nào</span>
                <span className="text-xs text-zinc-500 max-w-xs">
                  Hãy chắc chắn thiết bị Player đã mở, đang hiển thị mã OTP 6 số và kết nối cùng Wi-Fi.
                </span>
              </div>
            ) : (
              <div className="grid gap-2 max-h-64 overflow-y-auto pr-1">
                {localDevices.map((dev) => (
                  <div
                    key={dev.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 transition-all cursor-pointer"
                    onClick={() => handleSelectDevice(dev.osType)}
                  >
                    <div className="grid gap-0.5">
                      <span className="font-semibold text-zinc-200 text-sm">
                        Thiết bị {dev.osType || "Player"}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        Mã định danh: {dev.deviceHintCode?.slice(0, 12)}...
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8"
                    >
                      Kết nối
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Đóng
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="pairing-code">Mã pairing (OTP)</Label>
              <Input
                id="pairing-code"
                placeholder="Nhập mã 6 chữ số hiển thị trên tivi"
                maxLength={10}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={isLoading}
                autoFocus
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="device-name">Tên thiết bị</Label>
              <Input
                id="device-name"
                placeholder="VD: Màn hình sảnh chính"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="branch">Chi nhánh</Label>
              <Combobox
                items={branchItems}
                value={selectedBranch}
                onValueChange={(item: { value: string; label: string } | null) =>
                  setBranchId(item?.value ?? "")
                }
                itemToStringLabel={(item: { value: string; label: string }) => item.label}
                isItemEqualToValue={(
                  a: { value: string; label: string },
                  b: { value: string; label: string },
                ) => a.value === b.value}
                disabled={isLoading || isBranchLoading}
              >
                <ComboboxInput id="branch" placeholder="Chọn chi nhánh" showClear />
                <ComboboxContent>
                  <ComboboxEmpty>Không tìm thấy chi nhánh</ComboboxEmpty>
                  <ComboboxList>
                    <ComboboxCollection>
                      {(item: { value: string; label: string }) => (
                        <ComboboxItem key={item.value} value={item}>
                          {item.label}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            <DialogFooter className="mt-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => setStep(1)}
                disabled={isLoading}
              >
                Quay lại
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !code.trim() || !name.trim() || !branchId}
              >
                {isLoading ? "Đang kết nối..." : "Kết nối thiết bị"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
