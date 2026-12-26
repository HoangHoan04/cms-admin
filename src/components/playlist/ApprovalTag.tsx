import { StatusTag } from "@/components/ui/status-tag";
import { getApprovalStatus } from "@/config/status";
import { Check, Clock, PencilLine, X } from "lucide-react";
import type { ReactNode } from "react";

const icons: Record<string, ReactNode> = {
  PENDING_APPROVAL: <Clock />,
  APPROVED: <Check />,
  DRAFT: <PencilLine />,
  REJECTED: <X />,
};

export function ApprovalTag({ status }: { status?: string }) {
  const meta = getApprovalStatus(status);
  return <StatusTag tone={meta.tone} icon={icons[meta.code]} value={meta.name} />;
}
