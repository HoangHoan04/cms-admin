import { StatusTag } from "@/components/ui/status-tag";
import { getDeviceStatus } from "@/config/status";

export function DeviceStatusTag({ status }: { status?: string }) {
  const meta = getDeviceStatus(status);
  return <StatusTag tone={meta.tone} value={meta.name} />;
}
