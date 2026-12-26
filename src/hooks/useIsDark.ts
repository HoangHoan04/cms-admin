import useDashboardStore from "@/store/dashboardStore";
import { useSyncExternalStore } from "react";

const media = window.matchMedia("(prefers-color-scheme: dark)");
const subscribe = (onChange: () => void) => {
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export const useIsDark = () => {
  const theme = useDashboardStore((s) => s.settings.theme);
  const systemDark = useSyncExternalStore(subscribe, () => media.matches);
  return theme === "dark" || (theme === "system" && systemDark);
};
