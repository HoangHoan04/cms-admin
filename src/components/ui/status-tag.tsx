import { cn } from "@/lib/utils";
import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleMinus,
  type LucideIcon,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";

export type Tone = "ok" | "warn" | "bad" | "brand" | "off";

const toneClass: Record<Tone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  brand: "bg-brand-soft text-brand-ink",
  off: "bg-muted text-ink-2",
};

export const toneDot: Record<Tone, string> = {
  ok: "bg-dot-ok",
  warn: "bg-dot-warn",
  bad: "bg-dot-bad",
  brand: "bg-primary",
  off: "bg-dot-off",
};

/** Biểu tượng thay cho chấm màu khi bật "Hỗ trợ mù màu" */
const toneIcon: Record<Tone, LucideIcon> = {
  ok: CircleCheck,
  warn: CircleDashed,
  bad: CircleAlert,
  brand: Wrench,
  off: CircleMinus,
};

const severityTone: Record<string, Tone> = {
  success: "ok",
  info: "brand",
  warning: "warn",
  danger: "bad",
  secondary: "off",
};

interface StatusTagProps {
  tone?: Tone;
  severity?: string;
  value?: ReactNode;
  icon?: ReactNode;
  dot?: boolean;
  className?: string;
}

export function StatusTag({
  tone,
  severity = "secondary",
  value,
  icon,
  dot = true,
  className,
}: StatusTagProps) {
  const t = tone ?? severityTone[severity] ?? "off";
  const ToneIcon = toneIcon[t];

  return (
    <span
      className={cn(
        "inline-flex h-[22px] w-fit shrink-0 items-center gap-1.5 rounded-sm px-2 text-xs font-medium whitespace-nowrap [&>svg]:size-3 [&>svg]:shrink-0",
        toneClass[t],
        className,
      )}
    >
      {icon ??
        (dot && (
          <>
            <span className={cn("size-1.5 shrink-0 rounded-full a11y:hidden", toneDot[t])} />
            <ToneIcon className="hidden size-3 a11y:block" aria-hidden />
          </>
        ))}
      {value}
    </span>
  );
}
