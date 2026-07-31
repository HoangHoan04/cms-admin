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
import { Monitor, Wifi, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";

export function PairDeviceModal({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [branchId, setBranchId] = useState("");
  const [scanEnabled, setScanEnabled] = useState(false);

  const { onPairDevice, isLoading } = usePairDevice();
  const { data: branchOptions, isLoading: isBranchLoading } = useSelectBoxBranch();
  const { data: localDevices, isLoading: isScanning, refetch: refetchLocal } =
    useDiscoverLocalDevices(scanEnabled);

  const branchItems: { value: string; label: string }[] = useMemo(
    () =>
      branchOptions?.map((branch) => ({
        value: branch.id,
        label: branch.name,
      })) ?? [],
    [branchOptions],
  );

  const selectedBranch = branchItems.find((item) => item.value === branchId) ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !branchId || !name) return;

    await onPairDevice({ code, branchId, name });
    setOpen(false);
    setCode("");
    setName("");
    setBranchId("");
    setScanEnabled(false);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) setScanEnabled(false); }}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Monitor className="mr-2 size-4" />
            Kết nối thiết bị mới
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kết nối thiết bị mới</DialogTitle>
          <DialogDescription>
            Dò tìm thiết bị tự động qua Wi-Fi hoặc nhập mã pairing để kết nối thiết bị.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 form-scrollable max-h-[70vh] overflow-y-auto px-1">
          {/* Section: Wi-Fi Discovery */}
          <div className="border border-dashed border-zinc-700 rounded-lg p-3 bg-zinc-900/30 grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Wifi className="size-4 text-emerald-400" />
                Dò tìm thiết bị tự động
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() => {
                  setScanEnabled(true);
                  refetchLocal();
                }}
                disabled={isScanning}
              >
                {isScanning && <Loader2 className="mr-2 size-3 animate-spin" />}
                {isScanning ? "Đang quét..." : "Quét Wi-Fi"}
              </Button>
            </div>
            
            {scanEnabled && (
              <div className="mt-1 grid gap-1 text-xs">
                {isScanning ? (
                  <p className="text-zinc-500">Đang quét các thiết bị trong cùng mạng Wi-Fi...</p>
                ) : localDevices.length === 0 ? (
                  <p className="text-zinc-400">Không tìm thấy thiết bị nào chưa kích hoạt cùng Wi-Fi. Hãy bật màn hình Player để hiện mã QR/OTP trước khi quét.</p>
                ) : (
                  <div className="grid gap-2 max-h-36 overflow-y-auto mt-1 pr-1">
                    {localDevices.map((dev) => (
                      <div
                        key={dev.id}
                        className="flex items-center justify-between p-2 rounded bg-zinc-800/80 border border-zinc-700 hover:bg-zinc-800 cursor-pointer"
                        onClick={() => {
                          const codeInput = document.getElementById("pairing-code");
                          codeInput?.focus();
                        }}
                      >
                        <div className="grid gap-0.5">
                          <span className="font-medium text-zinc-200">
                            Thiết bị {dev.osType || "Player"}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono">
                            Mã tạm: {dev.deviceHintCode?.slice(0, 8)}...
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          className="h-7 px-2 text-[10px] bg-zinc-700 hover:bg-zinc-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            const codeInput = document.getElementById("pairing-code");
                            codeInput?.focus();
                          }}
                        >
                          Chọn thiết bị
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pairing-code">Mã pairing</Label>
              <Input
                id="pairing-code"
                placeholder="Nhập mã 6 chữ số hiển thị trên tivi"
                maxLength={10}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={isLoading}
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
        </form>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !code.trim() || !name.trim() || !branchId}
          >
            {isLoading ? "Đang kết nối..." : "Kết nối"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
