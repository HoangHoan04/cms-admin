import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useMobileNav } from "@/store/mobileNavStore";
import { getRouteByPath } from "@/utils";
import { ChevronRight, Menu } from "lucide-react";
import { Fragment, type ReactNode, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { type PageSlots, PageSlotsContext, usePageSlots } from "./pageSlots";

export interface Crumb {
  label: string;
  path?: string;
}

export interface ViewTab {
  key: string;
  title: ReactNode;
  content: ReactNode;
}

interface BaseViewProps {
  children?: ReactNode;
  /** Mặc định lấy tên trang trong ROUTES */
  title?: ReactNode;
  /** Mặc định là trang cha khi đang ở trang con */
  crumbs?: Crumb[];
  /** Huy hiệu hoặc chú thích đứng trước các nút trên tiêu đề */
  meta?: ReactNode;
  actions?: ReactNode;
  isLoading?: boolean;
  tabs?: ViewTab[];
  /** Thêm khoảng cách trong cho trang không phải là bảng */
  padded?: boolean;
  className?: string;
}

export default function BaseView(props: BaseViewProps) {
  const outer = usePageSlots();
  // Một số khối dùng lại BaseView bên trong trang khác. Khi đó chỉ vẽ nội dung.
  if (outer) return <ViewBody {...props} />;
  return <PageView {...props} />;
}

function PageView({ title, crumbs, meta, actions, ...body }: BaseViewProps) {
  const { pathname } = useLocation();
  const openNav = useMobileNav((s) => s.setOpen);
  const route = useMemo(() => getRouteByPath(pathname), [pathname]);

  const [actionsEl, setActionsEl] = useState<HTMLElement | null>(null);
  const [toolbarEnd, setToolbarEnd] = useState<HTMLElement | null>(null);
  const slots = useMemo<PageSlots>(
    () => ({ actions: actionsEl, toolbarEnd, setToolbarEnd }),
    [actionsEl, toolbarEnd],
  );

  const isSubPage = !!route?.path?.match(/\/(:\w+|add)$/);
  const trail: Crumb[] =
    crumbs ??
    (isSubPage && route?.parent ? [{ label: route.parent.label, path: route.parent.path }] : []);

  return (
    <PageSlotsContext.Provider value={slots}>
      <div className="flex h-full flex-col overflow-hidden">
        <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-4 py-2 lg:px-5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Mở menu"
            onClick={() => openNav(true)}
          >
            <Menu />
          </Button>
          <div className="flex min-w-0 items-center gap-1.5">
            {trail.map((c) => (
              <Fragment key={c.label}>
                {c.path ? (
                  <Link
                    to={c.path}
                    className="shrink-0 text-muted-foreground hover:text-foreground max-sm:hidden"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span className="shrink-0 text-muted-foreground max-sm:hidden">{c.label}</span>
                )}
                <ChevronRight className="size-3.5 shrink-0 text-muted-foreground max-sm:hidden" />
              </Fragment>
            ))}
            <h1 className="truncate text-base font-semibold">{title ?? route?.label}</h1>
          </div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            {meta}
            <div ref={setActionsEl} className="flex flex-wrap items-center gap-2 empty:hidden" />
            {actions}
          </div>
        </header>
        <ViewBody {...body} />
      </div>
    </PageSlotsContext.Provider>
  );
}

function ViewBody({ children, isLoading, tabs, padded, className }: BaseViewProps) {
  const [active, setActive] = useState(tabs?.[0]?.key);

  if (isLoading) {
    return (
      <div className="flex min-h-40 flex-1 items-center justify-center">
        <Spinner className="size-5 text-muted-foreground" />
      </div>
    );
  }

  if (tabs?.length) {
    const current = tabs.find((t) => t.key === active) ?? tabs[0];
    return (
      <>
        <ViewTabs tabs={tabs} active={current.key} onChange={setActive} />
        <div className={cn("min-h-0 flex-1 overflow-y-auto", padded && "p-5", className)}>
          {current.content}
        </div>
      </>
    );
  }

  return (
    <div
      className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", padded && "p-5", className)}
    >
      {children}
    </div>
  );
}

export function ViewTabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { key: string; title: ReactNode }[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "no-scrollbar flex shrink-0 gap-5 overflow-x-auto border-b border-border px-5",
        className,
      )}
    >
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={t.key === active}
          onClick={() => onChange(t.key)}
          className={cn(
            "h-10 shrink-0 font-medium whitespace-nowrap",
            t.key === active
              ? "text-foreground shadow-[inset_0_-2px_0_var(--primary)]"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.title}
        </button>
      ))}
    </div>
  );
}

/** Đưa nút lên tiêu đề trang. Ở ngoài trang thì vẽ ngay tại chỗ. */
export function HeaderActions({ children }: { children: ReactNode }) {
  const slots = usePageSlots();
  if (!slots) return <div className="flex flex-wrap items-center gap-2 p-3">{children}</div>;
  return slots.actions ? createPortal(children, slots.actions) : null;
}
