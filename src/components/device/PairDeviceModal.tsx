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
import { usePairDevice } from "@/hooks/device";
import { Monitor } from "lucide-react";
import { useMemo, useState } from "react";

export function PairDeviceModal({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [branchId, setBranchId] = useState("");

  const { onPairDevice, isLoading } = usePairDevice();
  const { data: branchOptions, isLoading: isBranchLoading } = useSelectBoxBranch();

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
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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
            Nhập mã pairing 6 chữ số đang hiển thị trên tivi để kết nối thiết bị.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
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
