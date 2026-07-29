import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import useDashboardStore from "@/store/dashboardStore";
import { useToast } from "@/store/toastStore";
import { Copy, LogOut, RefreshCw, Settings } from "lucide-react";
import React from "react";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox";

const primaryColors = [
  { name: "blue", value: "#3b82f6" },
  { name: "red", value: "#ef4444" },
  { name: "yellow", value: "#f59e0b" },
  { name: "brown", value: "#78350f" },
  { name: "purple", value: "#8b5cf6" },
  { name: "pink", value: "#ec4899" },
  { name: "orange", value: "#f97316" },
  { name: "emerald", value: "#10b981" },
  { name: "teal", value: "#14b8a6" },
  { name: "indigo", value: "#6366f1" },
];

const solidColors = [
  "#ffffff",
  "#f8fafc",
  "#f0fdf4",
  "#eff6ff",
  "#fdf2f8",
  "#faf5ff",
  "#fffbeb",
  "#f0f9ff",
  "#fef2f2",
  "#f5f5f4",
];

const solidColorsDark = [
  "#1c1c1c",
  "#1e1e2e",
  "#18181b",
  "#0f172a",
  "#1a1a2e",
  "#16213e",
  "#0d1117",
  "#111827",
  "#1f2937",
  "#27272a",
];

const gradientColors = [
  "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
  "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
  "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)",
  "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
  "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
  "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
  "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
  "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
  "linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)",
  "linear-gradient(135deg, #fae8ff 0%, #f5d0fe 100%)",
];

const gradientColorsDark = [
  "linear-gradient(135deg, #1c1c1c 0%, #2d2d2d 100%)",
  "linear-gradient(135deg, #0f0c29 0%, #302b63 100%)",
  "linear-gradient(135deg, #141e30 0%, #243b55 100%)",
  "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
  "linear-gradient(135deg, #0d0d0d 0%, #1a0533 100%)",
  "linear-gradient(135deg, #0f2027 0%, #203a43 100%)",
  "linear-gradient(135deg, #1f1c2c 0%, #928dab 100%)",
  "linear-gradient(135deg, #16222a 0%, #3a6073 100%)",
  "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)",
  "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)",
];

const layoutModes = [
  "horizontal",
  "detached",
  "modern",
  "two column",
  "hovered",
  "boxed",
  "horizontal single",
  "horizontal overlay",
  "horizontal box",
  "menu aside",
  "transparent",
  "without header",
  "RTL",
];

const transitionEffects = [
  "fade",
  "fade-side",
  "fade-up",
  "fade-down",
  "fade-zoom",
  "slide-left",
  "slide-right",
  "zoom-in",
  "zoom-out",
  "rotate",
  "flip-x",
  "flip-y",
  "bounce",
  "slide-up",
  "slide-down",
];
interface DeferredInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
> {
  value: string;
  onSave: (value: string) => void;
}

const DeferredInput: React.FC<DeferredInputProps> = ({ value, onSave, ...props }) => {
  const [localValue, setLocalValue] = React.useState(value);

  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleBlur = () => {
    if (localValue !== value) {
      onSave(localValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSave(localValue);
      e.currentTarget.blur();
    }
  };

  return (
    <Input
      {...props}
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
};

interface ComboOption {
  value: string;
  label: string;
}

interface ComboSelectProps {
  options: ComboOption[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

const ComboSelect: React.FC<ComboSelectProps> = ({
  options,
  value,
  onValueChange,
  className,
  placeholder,
}) => {
  const selected = options.find((o) => o.value === value) ?? null;

  return (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(item: ComboOption | null) => {
        if (item) onValueChange(item.value);
      }}
      itemToStringLabel={(item: ComboOption) => item.label}
      isItemEqualToValue={(a: ComboOption, b: ComboOption) => a.value === b.value}
    >
      <ComboboxInput className={className} placeholder={placeholder} />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxCollection>
            {(item: ComboOption) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxCollection>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

interface DeferredSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  label: string;
  unit?: string;
  onSave: (value: number) => void;
}

const DeferredSlider: React.FC<DeferredSliderProps> = ({
  value,
  min,
  max,
  step = 1,
  label,
  unit = "",
  onSave,
}) => {
  const [localValue, setLocalValue] = React.useState(value);

  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="font-medium mb-2">{label}</span>
        <span className="text-muted-foreground">
          {localValue}
          {unit}
        </span>
      </div>
      <Slider
        value={[localValue]}
        min={min}
        max={max}
        step={step}
        onValueChange={(val) => setLocalValue(val[0])}
        onValueCommit={(val) => onSave(val[0])}
      />
    </div>
  );
};

export const ConfigSetting: React.FC = () => {
  const isConfigOpen = useDashboardStore((state) => state.isConfigOpen);
  const setConfigOpen = useDashboardStore((state) => state.setConfigOpen);
  const settings = useDashboardStore((state) => state.settings);
  const updateSettings = useDashboardStore((state) => state.updateSettings);
  const resetSettings = useDashboardStore((state) => state.resetSettings);
  const clearTabs = useDashboardStore((state) => state.clearTabs);

  const { showToast } = useToast();

  const [hasBeenOpened, setHasBeenOpened] = React.useState(false);

  React.useEffect(() => {
    if (isConfigOpen && !hasBeenOpened) {
      const timer = setTimeout(() => {
        setHasBeenOpened(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isConfigOpen, hasBeenOpened]);

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
    showToast({
      type: "success",
      title: "Đã sao chép",
      message: "Cấu hình đã được sao chép vào clipboard",
      timeout: 3000,
    });
  };

  const handleLogout = () => {
    localStorage.clear();
    clearTabs();
    resetSettings();
    window.location.reload();
  };

  return (
    <Sheet open={isConfigOpen} onOpenChange={setConfigOpen}>
      <SheetContent
        side={settings.configPosition}
        className="w-full sm:max-w-lg p-0 flex flex-col h-full overflow-hidden bg-background border-border no-override"
      >
        <SheetHeader className="p-6 border-b border-border flex flex-row items-center gap-2 shrink-0">
          <Settings
            className="size-5 text-primary animate-spin"
            style={{ animationDuration: "4s" }}
          />
          <SheetTitle className="text-lg font-bold">Cài đặt hệ thống</SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 w-full min-h-0">
          {hasBeenOpened ? (
            <div className="px-6 py-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Cài đặt chung</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Tiêu đề động</span>
                  <Switch
                    size="sm"
                    checked={settings.dynamicTitle}
                    onCheckedChange={(val) => updateSettings({ dynamicTitle: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Nút điều hướng lên đầu trang</span>
                  <Switch
                    size="sm"
                    checked={settings.backToTop}
                    onCheckedChange={(val) => updateSettings({ backToTop: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Watermark hiển thị trên trang</span>
                  <Switch
                    size="sm"
                    checked={settings.watermark}
                    onCheckedChange={(val) => updateSettings({ watermark: val })}
                  />
                </div>

                {settings.watermark && (
                  <div className="space-y-1.5 pl-2 border-l-2 border-primary animate-in fade-in duration-200">
                    <span className="text-[11px] text-muted-foreground">Nội dung watermark</span>
                    <DeferredInput
                      className="h-8 text-xs"
                      value={settings.watermarkText}
                      onSave={(val) => updateSettings({ watermarkText: val })}
                      placeholder="Nội dung watermark"
                    />
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Giao diện</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Theme</span>
                  <ComboSelect
                    className="w-30 h-8 text-xs"
                    value={settings.theme}
                    onValueChange={(val) => updateSettings({ theme: val as any })}
                    options={[
                      { value: "light", label: "Sáng" },
                      { value: "dark", label: "Tối" },
                      { value: "system", label: "Hệ thống" },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Chế độ mù màu</span>
                  <Switch
                    size="sm"
                    checked={settings.colorBlind}
                    onCheckedChange={(val) => updateSettings({ colorBlind: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Chế độ xám (Grayscale)</span>
                  <Switch
                    size="sm"
                    checked={settings.grayscale}
                    onCheckedChange={(val) => updateSettings({ grayscale: val })}
                  />
                </div>

                <DeferredSlider
                  value={settings.borderRadius}
                  min={0}
                  max={24}
                  step={2}
                  label="Border radius (Bo tròn các thành phần)"
                  unit="px"
                  onSave={(val) => updateSettings({ borderRadius: val })}
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Font family (Kiểu chữ)</span>
                  <ComboSelect
                    className="w-35 h-8 text-xs"
                    value={settings.fontFamily}
                    onValueChange={(val) => updateSettings({ fontFamily: val })}
                    options={[
                      { value: "Inter", label: "Inter" },
                      { value: "Roboto", label: "Roboto" },
                      { value: "Montserrat", label: "Montserrat" },
                      { value: "Playfair Display", label: "Playfair Display" },
                      { value: "Outfit", label: "Outfit" },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Font weight (Độ đậm của chữ)</span>
                  <ComboSelect
                    className="w-30 h-8 text-xs"
                    value={settings.fontWeight}
                    onValueChange={(val) => updateSettings({ fontWeight: val as any })}
                    options={[
                      { value: "light", label: "Light" },
                      { value: "normal", label: "Normal" },
                      { value: "medium", label: "Medium" },
                      { value: "semibold", label: "Semibold" },
                    ]}
                  />
                </div>

                <DeferredSlider
                  value={settings.titleSize}
                  min={14}
                  max={32}
                  label="Font size (Kích thước chữ tiêu đề)"
                  unit="px"
                  onSave={(val) => updateSettings({ titleSize: val })}
                />

                <DeferredSlider
                  value={settings.bodySize}
                  min={12}
                  max={20}
                  label="Font size (Kích thước chữ thân)"
                  unit="px"
                  onSave={(val) => updateSettings({ bodySize: val })}
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Kiểu chữ in đậm (Bold)</span>
                  <Switch
                    size="sm"
                    checked={settings.boldText}
                    onCheckedChange={(val) => updateSettings({ boldText: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Kiểu chữ in nghiêng (Italic)</span>
                  <Switch
                    size="sm"
                    checked={settings.italicText}
                    onCheckedChange={(val) => updateSettings({ italicText: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Kiểu chữ in hoa (Uppercase)</span>
                  <Switch
                    size="sm"
                    checked={settings.uppercaseText}
                    onCheckedChange={(val) => updateSettings({ uppercaseText: val })}
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold block">Màu chính (Primary color)</span>
                  <div className="grid grid-cols-5 gap-3">
                    {primaryColors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => updateSettings({ primaryColor: color.value })}
                        className={cn(
                          "size-8 rounded-md border border-black/10 transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95 shadow-xs flex items-center justify-center",
                          settings.primaryColor === color.value
                            ? "ring-2 ring-primary ring-offset-2 scale-105"
                            : "",
                        )}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      >
                        {settings.primaryColor === color.value && (
                          <div className="size-2 rounded-full bg-white shadow-xs" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold">
                      Màu nền thanh điều hướng (Navbar color)
                    </span>
                    <ComboSelect
                      className="w-27.5 h-8 text-xs"
                      value={settings.navbarColorType}
                      onValueChange={(val) => updateSettings({ navbarColorType: val as any })}
                      options={[
                        { value: "solid", label: "Màu đơn" },
                        { value: "gradient", label: "Màu gradient" },
                      ]}
                    />
                  </div>

                  {(["light", "dark"] as const).map((mode) => {
                    const isLight = mode === "light";
                    const palette =
                      settings.navbarColorType === "solid"
                        ? isLight
                          ? solidColors
                          : solidColorsDark
                        : isLight
                          ? gradientColors
                          : gradientColorsDark;
                    const currentVal = isLight
                      ? settings.navbarColorLight
                      : settings.navbarColorDark;
                    const updateKey = isLight ? "navbarColorLight" : "navbarColorDark";
                    const label = isLight ? "Light" : "Dark";

                    return (
                      <div key={mode} className="space-y-1.5">
                        <span className="text-xs font-semibold text-muted-foreground tracking-wider">
                          {label}
                        </span>
                        <div className="grid grid-cols-5 gap-3 mt-3">
                          {palette.map((color, index) => (
                            <button
                              key={color}
                              onClick={() => updateSettings({ [updateKey]: color } as any)}
                              className={cn(
                                "size-8 rounded-md border transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95 shadow-xs flex items-center justify-center",
                                isLight ? "border-black/10" : "border-white/10",
                                currentVal === color
                                  ? "ring-2 ring-primary ring-offset-2 scale-105"
                                  : "",
                              )}
                              style={{
                                background: color,
                              }}
                              title={
                                settings.navbarColorType === "gradient"
                                  ? `Gradient ${index + 1}`
                                  : color
                              }
                            >
                              {currentVal === color && (
                                <div
                                  className={cn(
                                    "size-2 rounded-full shadow-xs",
                                    isLight ? "bg-primary" : "bg-white",
                                  )}
                                />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold">Màu sidebar</span>
                    <ComboSelect
                      className="w-27.5 h-8 text-xs"
                      value={settings.sidebarColorType}
                      onValueChange={(val) => updateSettings({ sidebarColorType: val as any })}
                      options={[
                        { value: "solid", label: "Màu đơn" },
                        { value: "gradient", label: "Màu gradient" },
                      ]}
                    />
                  </div>

                  {(["light", "dark"] as const).map((mode) => {
                    const isLight = mode === "light";
                    const palette =
                      settings.sidebarColorType === "solid"
                        ? isLight
                          ? solidColors
                          : solidColorsDark
                        : isLight
                          ? gradientColors
                          : gradientColorsDark;
                    const currentVal = isLight
                      ? settings.sidebarColorLight
                      : settings.sidebarColorDark;
                    const updateKey = isLight ? "sidebarColorLight" : "sidebarColorDark";
                    const label = isLight ? "Light" : "Dark";

                    return (
                      <div key={mode} className="space-y-1.5">
                        <span className="text-xs font-semibold text-muted-foreground tracking-wider">
                          {label}
                        </span>
                        <div className="grid grid-cols-5 gap-3 mt-3">
                          {palette.map((color, index) => (
                            <button
                              key={color}
                              onClick={() => updateSettings({ [updateKey]: color } as any)}
                              className={cn(
                                "size-8 rounded-md border transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95 shadow-xs flex items-center justify-center",
                                isLight ? "border-black/10" : "border-white/10",
                                currentVal === color
                                  ? "ring-2 ring-primary ring-offset-2 scale-105"
                                  : "",
                              )}
                              style={{
                                background: color,
                              }}
                              title={
                                settings.sidebarColorType === "gradient"
                                  ? `Gradient ${index + 1}`
                                  : color
                              }
                            >
                              {currentVal === color && (
                                <div
                                  className={cn(
                                    "size-2 rounded-full shadow-xs",
                                    isLight ? "bg-primary" : "bg-white",
                                  )}
                                />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Bố cục</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Chế độ bố cục</span>
                  <ComboSelect
                    className="w-40 h-8 text-xs"
                    value={settings.layoutMode}
                    onValueChange={(val) => updateSettings({ layoutMode: val as any })}
                    options={layoutModes.map((mode) => ({
                      value: mode,
                      label: mode.toUpperCase(),
                    }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Vị trí sidebar</span>
                  <ComboSelect
                    className="w-30 h-8 text-xs"
                    value={settings.sidebarPosition}
                    onValueChange={(val) => updateSettings({ sidebarPosition: val as any })}
                    options={[
                      { value: "left", label: "Trái" },
                      { value: "right", label: "Phải" },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Vị trí cài đặt</span>
                  <ComboSelect
                    className="w-30 h-8 text-xs"
                    value={settings.configPosition}
                    onValueChange={(val) => updateSettings({ configPosition: val as any })}
                    options={[
                      { value: "left", label: "Trái" },
                      { value: "right", label: "Phải" },
                    ]}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Sidebar</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiện sidebar</span>
                  <Switch
                    size="sm"
                    checked={settings.showSidebar}
                    onCheckedChange={(val) => updateSettings({ showSidebar: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Thu gọn sidebar</span>
                  <Switch
                    size="sm"
                    checked={settings.collapseSidebar}
                    onCheckedChange={(val) => updateSettings({ collapseSidebar: val })}
                  />
                </div>

                <DeferredSlider
                  value={settings.sidebarWidth}
                  min={200}
                  max={320}
                  label="Chiều rộng sidebar"
                  unit="px"
                  onSave={(val) => updateSettings({ sidebarWidth: val })}
                />

                <DeferredSlider
                  value={settings.sidebarCollapsedWidth}
                  min={60}
                  max={100}
                  label="Chiều rộng khi thu gọn"
                  unit="px"
                  onSave={(val) => updateSettings({ sidebarCollapsedWidth: val })}
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Menu dạng accordion</span>
                  <Switch
                    size="sm"
                    checked={settings.accordionMenu}
                    onCheckedChange={(val) => updateSettings({ accordionMenu: val })}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Tabs</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiện tabs</span>
                  <Switch
                    size="sm"
                    checked={settings.showTabs}
                    onCheckedChange={(val) => updateSettings({ showTabs: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Lưu tabs</span>
                  <Switch
                    size="sm"
                    checked={settings.persistTabs}
                    onCheckedChange={(val) => updateSettings({ persistTabs: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Kéo thả tabs</span>
                  <Switch
                    size="sm"
                    checked={settings.dragTabs}
                    onCheckedChange={(val) => updateSettings({ dragTabs: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiện icon tabs</span>
                  <Switch
                    size="sm"
                    checked={settings.showTabIcons}
                    onCheckedChange={(val) => updateSettings({ showTabIcons: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiện nút phóng to</span>
                  <Switch
                    size="sm"
                    checked={settings.showMaximizeTab}
                    onCheckedChange={(val) => updateSettings({ showMaximizeTab: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Kiểu tab</span>
                  <ComboSelect
                    className="w-30 h-8 text-xs"
                    value={settings.tabStyle}
                    onValueChange={(val) => updateSettings({ tabStyle: val as any })}
                    options={[
                      { value: "chrome", label: "Chrome" },
                      { value: "card", label: "Card" },
                      { value: "icon", label: "Icon" },
                      { value: "simple", label: "Đơn giản" },
                    ]}
                  />
                </div>

                <DeferredSlider
                  value={settings.maxTabs}
                  min={3}
                  max={20}
                  label="Số tab tối đa"
                  onSave={(val) => updateSettings({ maxTabs: val })}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Hiệu ứng</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Thanh tiến trình</span>
                  <Switch
                    size="sm"
                    checked={settings.pageProgress}
                    onCheckedChange={(val) => updateSettings({ pageProgress: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Loader trang</span>
                  <Switch
                    size="sm"
                    checked={settings.pageLoader}
                    onCheckedChange={(val) => updateSettings({ pageLoader: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Chuyển trang</span>
                  <Switch
                    size="sm"
                    checked={settings.pageTransition}
                    onCheckedChange={(val) => updateSettings({ pageTransition: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiệu ứng chuyển</span>
                  <ComboSelect
                    className="w-35 h-8 text-xs"
                    value={settings.transitionEffect}
                    onValueChange={(val) => updateSettings({ transitionEffect: val })}
                    options={transitionEffects.map((effect) => ({
                      value: effect,
                      label: effect,
                    }))}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary">Footer</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Hiện footer</span>
                  <Switch
                    size="sm"
                    checked={settings.showFooter}
                    onCheckedChange={(val) => updateSettings({ showFooter: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Footer cố định</span>
                  <Switch
                    size="sm"
                    checked={settings.fixedFooter}
                    onCheckedChange={(val) => updateSettings({ fixedFooter: val })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Tên công ty</span>
                  <DeferredInput
                    className="h-8 text-xs"
                    value={settings.companyName}
                    onSave={(val) => updateSettings({ companyName: val })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Website công ty</span>
                  <DeferredInput
                    className="h-8 text-xs"
                    value={settings.companyWebsite}
                    onSave={(val) => updateSettings({ companyWebsite: val })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Năm bản quyền</span>
                  <DeferredInput
                    className="h-8 text-xs"
                    value={settings.copyrightYear}
                    onSave={(val) => updateSettings({ copyrightYear: val })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Số ICP</span>
                  <DeferredInput
                    className="h-8 text-xs"
                    value={settings.icpNumber}
                    onSave={(val) => updateSettings({ icpNumber: val })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Liên kết ICP</span>
                  <DeferredInput
                    className="h-8 text-xs"
                    value={settings.icpLink}
                    onSave={(val) => updateSettings({ icpLink: val })}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="px-6 py-6 space-y-6 animate-pulse">
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-8 bg-muted rounded w-full" />
                <div className="h-8 bg-muted rounded w-full" />
                <div className="h-8 bg-muted rounded w-full" />
              </div>
              <div className="space-y-4 pt-4">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-8 bg-muted rounded w-full" />
                <div className="h-8 bg-muted rounded w-full" />
              </div>
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t border-border bg-muted/20 space-y-2 mt-auto shrink-0">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetSettings}
              className="w-full flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="size-3.5" />
              Khôi phục mặc định
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopyConfig}
              className="w-full flex items-center justify-center gap-1.5"
            >
              <Copy className="size-3.5" />
              Sao chép cấu hình
            </Button>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5"
          >
            <LogOut className="size-3.5" />
            Xoá cache & đăng xuất
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ConfigSetting;
