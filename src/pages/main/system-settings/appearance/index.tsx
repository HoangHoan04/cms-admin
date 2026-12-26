import { Segmented } from "@/components/common/Segmented";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useUser } from "@/store/authStore";
import useDashboardStore, {
  type Density,
  type FontSize,
  type ThemeMode,
} from "@/store/dashboardStore";
import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

const themes: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "Sáng" },
  { value: "dark", label: "Tối" },
  { value: "system", label: "Theo hệ thống" },
];
const densities: { value: Density; label: string }[] = [
  { value: "compact", label: "Gọn" },
  { value: "normal", label: "Vừa" },
  { value: "relaxed", label: "Rộng" },
];
const fontSizes: { value: FontSize; label: string }[] = [
  { value: 12, label: "12" },
  { value: 13, label: "13" },
  { value: 14, label: "14" },
  { value: 15, label: "15" },
];

export default function AppearancePage() {
  const user = useUser();
  const settings = useDashboardStore((s) => s.settings);
  const update = useDashboardStore((s) => s.updateSettings);
  const reset = useDashboardStore((s) => s.resetSettings);

  return (
    <BaseView
      padded
      actions={
        <Button variant="outline" onClick={reset}>
          <RotateCcw />
          Về mặc định
        </Button>
      }
    >
      <div className="mx-auto w-full max-w-[820px] divide-y divide-border">
        <Section title="Chủ đề" description="Chỉ áp dụng cho trình duyệt bạn đang dùng.">
          <div role="radiogroup" aria-label="Chủ đề" className="grid grid-cols-3 gap-3">
            {themes.map((t) => (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={settings.theme === t.value}
                onClick={() => update({ theme: t.value })}
                className={cn(
                  "overflow-hidden rounded-lg border text-left",
                  settings.theme === t.value
                    ? "border-primary ring-1 ring-primary"
                    : "border-border hover:border-line-strong",
                )}
              >
                <ThemePreview mode={t.value} />
                <span className="block px-3 py-2 font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Hiển thị" description="Mật độ và cỡ chữ của bảng, menu.">
          <Row label="Mật độ dòng" hint="Gọn giúp thấy nhiều dòng hơn">
            <Segmented
              label="Mật độ dòng"
              options={densities}
              value={settings.density}
              onChange={(density) => update({ density })}
            />
          </Row>
          <Row label="Cỡ chữ" hint="Áp dụng cho toàn bộ trang quản trị">
            <Segmented
              label="Cỡ chữ"
              options={fontSizes}
              value={settings.fontSize}
              onChange={(fontSize) => update({ fontSize })}
            />
          </Row>
          <Row label="Thu gọn menu bên" hint="Chỉ giữ cột biểu tượng">
            <Switch
              aria-label="Thu gọn menu bên"
              checked={settings.collapseSidebar}
              onCheckedChange={(collapseSidebar) => update({ collapseSidebar })}
            />
          </Row>
        </Section>

        <Section
          title="Dễ tiếp cận"
          description="Hỗ trợ khi khó phân biệt màu hoặc nhạy cảm với chuyển động."
        >
          <Row label="Hỗ trợ mù màu" hint="Trạng thái luôn kèm biểu tượng khác nhau">
            <Switch
              aria-label="Hỗ trợ mù màu"
              checked={settings.colorBlind}
              onCheckedChange={(colorBlind) => update({ colorBlind })}
            />
          </Row>
          <Row label="Giảm chuyển động" hint="Tắt hiệu ứng chuyển trang">
            <Switch
              aria-label="Giảm chuyển động"
              checked={settings.reduceMotion}
              onCheckedChange={(reduceMotion) => update({ reduceMotion })}
            />
          </Row>
        </Section>

        {user?.isAdmin && (
          <Section title="Thương hiệu" description="Chỉ quản trị viên thấy phần này.">
            <Row label="Tên công ty" hint="Hiện ở góc trên menu và trên watermark">
              <Input
                aria-label="Tên công ty"
                className="w-60"
                maxLength={60}
                placeholder={user.company?.name ?? "Ledio"}
                value={settings.companyName}
                onChange={(e) => update({ companyName: e.target.value })}
              />
            </Row>
            <Row label="Watermark trên trang" hint="Chữ mờ chống chụp lại dữ liệu nội bộ">
              <Switch
                aria-label="Watermark trên trang"
                checked={settings.watermark}
                onCheckedChange={(watermark) => update({ watermark })}
              />
            </Row>
          </Section>
        )}
      </div>
    </BaseView>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-x-14 gap-y-4 py-6 first:pt-1 md:grid-cols-[205px_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <p className="font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {children}
    </div>
  );
}

const previewColors = {
  light: { app: "#eff1f4", panel: "#ffffff", text: "#14181f", line: "#dfe3e9" },
  dark: { app: "#0c0e12", panel: "#15181e", text: "#edeff2", line: "#2b303a" },
};

function ThemePreview({ mode }: { mode: ThemeMode }) {
  const half = (c: (typeof previewColors)["light"]) => (
    <>
      <rect width="160" height="78" fill={c.app} />
      <rect x="8" y="13" width="24" height="4" rx="2" fill="#2447d6" />
      <rect x="8" y="22" width="20" height="4" rx="2" fill={c.line} />
      <rect x="8" y="31" width="24" height="4" rx="2" fill={c.line} />
      <path d="M38 78V12a4 4 0 0 1 4-4h118v70z" fill={c.panel} />
      <rect x="47" y="17" width="50" height="4" rx="2" fill={c.text} />
      <rect x="47" y="28" width="98" height="4" rx="2" fill={c.line} />
      <rect x="47" y="38" width="98" height="4" rx="2" fill={c.line} />
    </>
  );
  return (
    <svg viewBox="0 0 160 78" aria-hidden className="block w-full border-b border-border">
      {half(previewColors[mode === "dark" ? "dark" : "light"])}
      {mode === "system" && (
        <svg x="80" width="80" height="78" viewBox="80 0 80 78">
          {half(previewColors.dark)}
        </svg>
      )}
    </svg>
  );
}
