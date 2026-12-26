import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import Watermark from "@/components/common/Watermark";
import ConfirmHost from "@/components/layout/ConfirmHost";
import { useDeviceSocket } from "@/hooks/useDeviceSocket";
import { useIsDark } from "@/hooks/useIsDark";
import useDashboardStore from "@/store/dashboardStore";
import { getRouteByPath } from "@/utils";
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import CommandPalette from "./CommandPalette";

export default function AppLayout() {
  const settings = useDashboardStore((s) => s.settings);
  const isDark = useIsDark();
  const { pathname } = useLocation();
  useDeviceSocket();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("a11y-icons", settings.colorBlind);
    root.classList.toggle("reduce-motion", settings.reduceMotion);
    // Mọi cỡ chữ và khoảng cách tính theo rem, chữ nội dung là 13px khi gốc là 16px
    root.style.fontSize = `${(settings.fontSize / 13) * 16}px`;
  }, [isDark, settings.colorBlind, settings.reduceMotion, settings.fontSize]);

  useEffect(() => {
    const label = getRouteByPath(pathname)?.label;
    document.title = label ? `${label} · Ledio` : "Ledio";
  }, [pathname]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-app">
      <Watermark />
      <CommandPalette />
      <ConfirmHost />
      <AppSidebar />
      <main className="min-w-0 flex-1 lg:py-2 lg:pr-2">
        <div
          id="main-content-viewport"
          className="relative h-full overflow-hidden bg-background lg:rounded-xl lg:border lg:border-border"
        >
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
