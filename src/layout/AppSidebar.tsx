import { ROUTES } from "@/common/constants";
import { LogoMark } from "@/components/common/Logo";
import { initialsOf } from "@/components/common/PersonAvatar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { findMenuItem, type MenuItem, type MenuSection } from "@/config/menu";
import { useAttention } from "@/hooks/attention";
import { useMenuSections } from "@/hooks/permission";
import { cn } from "@/lib/utils";
import { useUser } from "@/store/authStore";
import { useCommandPalette } from "@/store/commandPaletteStore";
import useDashboardStore from "@/store/dashboardStore";
import { useMobileNav } from "@/store/mobileNavStore";
import { Search } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import HelpMenu from "./HelpMenu";
import NotificationMenu from "./NotificationMenu";
import UserMenu from "./UserMenu";

export default function AppSidebar() {
  const { pathname } = useLocation();
  const { open, setOpen } = useMobileNav();

  useEffect(() => setOpen(false), [pathname, setOpen]);

  return (
    <>
      <div className="flex shrink-0 max-lg:hidden">
        <NavContent />
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-auto! flex-row bg-app">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <NavContent forceExpanded />
        </SheetContent>
      </Sheet>
    </>
  );
}

function NavContent({ forceExpanded }: { forceExpanded?: boolean }) {
  const { pathname } = useLocation();
  const sections = useMenuSections();
  const collapsed = useDashboardStore((s) => s.settings.collapseSidebar) && !forceExpanded;
  const current = findMenuItem(pathname, sections);
  const section = current?.section ?? sections[0];
  const attention = useAttention();

  const badges: Record<string, number> = {
    [ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.key]: attention.pendingPlaylists,
    [ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_PENDING.key]: attention.pendingDevices,
  };

  return (
    <>
      <nav aria-label="Khu vực" className="flex w-16 shrink-0 flex-col items-center py-3">
        <Link to="/" aria-label="Ledio, về trang Tổng quan" className="mb-4 rounded-md p-0.5">
          <LogoMark className="size-7" />
        </Link>
        <div className="flex flex-col gap-1">
          {sections.map((s) => (
            <RailLink key={s.id} section={s} active={s.id === section?.id} />
          ))}
        </div>
        <div className="mt-auto flex flex-col items-center gap-2">
          <HelpMenu />
          <NotificationMenu items={attention.items} />
          <UserMenu />
        </div>
      </nav>

      {!collapsed && section && (
        <aside className="flex w-[220px] shrink-0 flex-col gap-2 py-2 pr-2">
          <CompanyLabel />
          <SearchButton />
          <nav
            aria-label={section.label}
            className="no-scrollbar -mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto px-1 pb-2"
          >
            {section.groups.map((group, i) => (
              <div key={group.label ?? i} className="flex flex-col gap-px">
                {group.label && (
                  <h2 className="mt-3 flex h-7 items-center px-2 text-xs font-medium text-muted-foreground">
                    {group.label}
                  </h2>
                )}
                {group.items.map((it) => (
                  <SidebarLink
                    key={it.id}
                    item={it}
                    badge={badges[it.id]}
                    active={it.id === current?.item.id}
                  />
                ))}
              </div>
            ))}
          </nav>
        </aside>
      )}
    </>
  );
}

function RailLink({ section, active }: { section: MenuSection; active: boolean }) {
  const Icon = section.icon;
  return (
    <Link
      to={section.groups[0].items[0].path}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-14 flex-col items-center gap-1 rounded-lg py-2 text-[11px] leading-4",
        active
          ? "bg-selected font-medium text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className={cn("size-[18px]", active && "text-brand-ink")} strokeWidth={1.75} />
      {section.label}
    </Link>
  );
}

function SidebarLink({ item, badge, active }: { item: MenuItem; badge?: number; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.path}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-[30px] shrink-0 items-center gap-2.5 rounded-md px-2 font-medium",
        active ? "bg-selected text-foreground" : "text-ink-2 hover:bg-selected/60",
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", active ? "text-brand-ink" : "text-muted-foreground")}
        strokeWidth={1.75}
      />
      <span className="truncate">{item.label}</span>
      {!!badge && (
        <span className="ml-auto rounded-sm bg-brand-soft px-1.5 text-[11px] leading-[18px] font-semibold text-brand-ink">
          {badge}
        </span>
      )}
    </Link>
  );
}

function CompanyLabel() {
  const user = useUser();
  const custom = useDashboardStore((s) => s.settings.companyName);
  const name = custom || user?.company?.name || "Ledio";
  return (
    <div className="flex h-9 items-center gap-2 px-2">
      <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-sm bg-foreground px-1 text-[10px] font-semibold text-background">
        {initialsOf(name)}
      </span>
      <span className="truncate font-semibold" title={name}>
        {name}
      </span>
    </div>
  );
}

function SearchButton() {
  const openPalette = useCommandPalette((s) => s.setOpen);
  return (
    <button
      type="button"
      onClick={() => openPalette(true)}
      className="flex h-8 shrink-0 items-center gap-2 rounded-md border border-border bg-background px-2 text-muted-foreground hover:border-line-strong"
    >
      <Search className="size-3.5" />
      <span className="truncate">Tìm hoặc chạy lệnh</span>
      <kbd className="ml-auto font-sans text-[11px] whitespace-nowrap">Ctrl K</kbd>
    </button>
  );
}
