import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";
export type Density = "compact" | "normal" | "relaxed";
export type FontSize = 12 | 13 | 14 | 15;

export interface DashboardSettings {
  theme: ThemeMode;
  density: Density;
  fontSize: FontSize;
  collapseSidebar: boolean;
  /** Hiện biểu tượng riêng cho từng trạng thái thay vì chỉ chấm màu */
  colorBlind: boolean;
  reduceMotion: boolean;
  /** Để trống thì lấy tên công ty của tài khoản */
  companyName: string;
  watermark: boolean;
}

interface DashboardState {
  settings: DashboardSettings;
  updateSettings: (next: Partial<DashboardSettings>) => void;
  resetSettings: () => void;
}

export const defaultSettings: DashboardSettings = {
  theme: "light",
  density: "normal",
  fontSize: 13,
  collapseSidebar: false,
  colorBlind: false,
  reduceMotion: false,
  companyName: "",
  watermark: false,
};

export const useDashboardStore = create<DashboardState>()(
  persist<DashboardState, [], [], Pick<DashboardState, "settings">>(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (next) => set((state) => ({ settings: { ...state.settings, ...next } })),
      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: "dashboard-store-settings",
      version: 2,
      migrate: (persisted) => {
        // Bản 1 có hơn 50 tuỳ chọn. Giữ lại các lựa chọn cá nhân còn dùng, bỏ phần còn lại.
        const old = (persisted as { settings?: Partial<DashboardSettings> } | undefined)?.settings;
        return {
          settings: {
            ...defaultSettings,
            theme: old?.theme ?? defaultSettings.theme,
            collapseSidebar: old?.collapseSidebar ?? false,
            colorBlind: old?.colorBlind ?? false,
            watermark: old?.watermark ?? false,
          },
        };
      },
      partialize: (state) => ({ settings: state.settings }),
    },
  ),
);

export default useDashboardStore;
