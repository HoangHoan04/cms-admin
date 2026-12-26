import BaseView from "@/components/layout/BaseView";
import { playlistPaths } from "@/components/playlist/usePlaylistActions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";

const steps = [
  { key: "info", label: "Thông tin" },
  { key: "media", label: "Ghép media" },
  { key: "preview", label: "Xem trước" },
] as const;

export type WizardStep = (typeof steps)[number]["key"];

/** Khung chung của ba bước tạo và sửa danh sách phát */
export default function WizardShell({
  step,
  title,
  onStep,
  back,
  footer,
  children,
}: {
  step: WizardStep;
  title: string;
  /** Có khi được phép nhảy giữa các bước */
  onStep?: (step: WizardStep) => void;
  back?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const current = steps.findIndex((s) => s.key === step);

  return (
    <BaseView
      title={title}
      crumbs={[{ label: "Danh sách phát", path: playlistPaths.list }]}
      className="flex flex-col overflow-hidden"
      actions={
        <Button variant="ghost" size="icon-sm" asChild>
          <Link to={playlistPaths.list} aria-label="Đóng">
            <X />
          </Link>
        </Button>
      }
    >
      <ol className="flex h-11 shrink-0 items-center gap-3 border-b border-border px-5">
        {steps.map((s, i) => (
          <Fragment key={s.key}>
            {i > 0 && <li aria-hidden className="h-px w-7 bg-line-strong max-sm:w-3" />}
            <li aria-current={i === current ? "step" : undefined}>
              <button
                type="button"
                disabled={!onStep || i === current}
                onClick={() => onStep?.(s.key)}
                className={cn(
                  "flex items-center gap-2",
                  i === current ? "font-semibold" : "text-muted-foreground",
                  onStep && i !== current && "hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-xs font-semibold [&_svg]:size-3",
                    i < current && "bg-ok-soft text-ok",
                    i === current && "bg-primary text-primary-foreground",
                    i > current && "bg-muted",
                  )}
                >
                  {i < current ? <Check strokeWidth={3} /> : i + 1}
                </span>
                {s.label}
              </button>
            </li>
          </Fragment>
        ))}
      </ol>
      {children}
      <footer className="flex shrink-0 items-center gap-2 border-t border-border px-5 py-3">
        {back}
        <div className="ml-auto flex gap-2">{footer}</div>
      </footer>
    </BaseView>
  );
}
