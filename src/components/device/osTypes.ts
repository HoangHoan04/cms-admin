import { enumData } from "@/common/enums";
import { Laptop, type LucideIcon, Monitor, Smartphone, Tv } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  ANDROID: Smartphone,
  WEB_OS: Tv,
  TIZEN: Tv,
  WINDOWS: Laptop,
  LINUX: Laptop,
  CHROME_OS: Laptop,
};

export const osName = (osType?: string | null) =>
  Object.values(enumData.OS_TYPE).find((o) => o.code === osType)?.name ?? osType ?? "";

export const osIcon = (osType?: string | null): LucideIcon => icons[osType ?? ""] ?? Monitor;
