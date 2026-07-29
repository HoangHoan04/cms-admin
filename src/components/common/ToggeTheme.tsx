import { Button } from "@/components/ui/button";
import useDashboardStore from "@/store/dashboardStore";
import { Laptop, Moon, Sun } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

function resolveThemeBg(theme: "light" | "dark" | "system"): {
  bg: string;
  isDark: boolean;
} {
  if (theme === "dark") return { bg: "#1c1c1c", isDark: true };
  if (theme === "light") return { bg: "#ffffff", isDark: false };
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return sysDark ? { bg: "#1c1c1c", isDark: true } : { bg: "#ffffff", isDark: false };
}

const ThemeTransitionOverlay: React.FC<{
  active: boolean;
  nextTheme: "light" | "dark" | "system" | null;
  x: number;
  y: number;
  onMidpoint: () => void;
  onComplete: () => void;
}> = ({ active, nextTheme, x, y, onMidpoint, onComplete }) => {
  const midpointFiredRef = useRef(false);
  const completeFiredRef = useRef(false);

  useEffect(() => {
    if (!active) {
      midpointFiredRef.current = false;
      completeFiredRef.current = false;
      return;
    }

    const midTimer = setTimeout(() => {
      if (!midpointFiredRef.current) {
        midpointFiredRef.current = true;
        onMidpoint();
      }
    }, 450);

    const endTimer = setTimeout(() => {
      if (!completeFiredRef.current) {
        completeFiredRef.current = true;
        onComplete();
      }
    }, 800);

    return () => {
      clearTimeout(midTimer);
      clearTimeout(endTimer);
    };
  }, [active, onComplete, onMidpoint]);

  if (!active || !nextTheme) return null;

  const { bg } = resolveThemeBg(nextTheme);

  return (
    <>
      <style>{`
        @keyframes ripple-expand {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
          }
          80% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0;
          }
        }
      `}</style>

      {createPortal(
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            pointerEvents: "none",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: "300vmax",
              height: "300vmax",
              borderRadius: "50%",
              backgroundColor: bg,
              animation: "ripple-expand 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards",
              zIndex: 99999,
            }}
          />
        </div>,
        document.body,
      )}
    </>
  );
};

export const ToggeTheme: React.FC = () => {
  const settings = useDashboardStore((state) => state.settings);
  const updateSettings = useDashboardStore((state) => state.updateSettings);
  const [animating, setAnimating] = useState(false);
  const [pendingTheme, setPendingTheme] = useState<"light" | "dark" | "system" | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const pendingThemeRef = useRef(pendingTheme);

  useEffect(() => {
    pendingThemeRef.current = pendingTheme;
  }, [pendingTheme]);

  const cycleTheme = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (animating) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = rect.left + rect.width / 2;
      const clickY = rect.top + rect.height / 2;
      setCoords({ x: clickX, y: clickY });

      const nextThemeMap: Record<string, "light" | "dark" | "system"> = {
        light: "dark",
        dark: "system",
        system: "light",
      };
      setPendingTheme(nextThemeMap[settings.theme] || "light");
      setAnimating(true);
    },
    [animating, settings.theme],
  );

  const handleMidpoint = useCallback(() => {
    if (pendingThemeRef.current) {
      updateSettings({ theme: pendingThemeRef.current });
    }
  }, [updateSettings]);

  const handleComplete = useCallback(() => {
    setAnimating(false);
    setPendingTheme(null);
  }, []);

  return (
    <>
      <ThemeTransitionOverlay
        active={animating}
        nextTheme={pendingTheme}
        x={coords.x}
        y={coords.y}
        onMidpoint={handleMidpoint}
        onComplete={handleComplete}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={cycleTheme}
        title="Đổi giao diện"
        className="focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none select-none"
        style={{ outline: "none", border: "none", boxShadow: "none" }}
      >
        {settings.theme === "light" && <Sun className="size-4 text-primary" />}
        {settings.theme === "dark" && <Moon className="size-4 text-primary" />}
        {settings.theme === "system" && <Laptop className="size-4 text-primary" />}
      </Button>
    </>
  );
};

export default ToggeTheme;
