import { ROUTES } from "@/common/constants";
import { formatTimeAgo, matchesText } from "@/common/helpers";
import { useConfirm } from "@/components/layout/confirm";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { getDeviceStatus } from "@/config/status";
import { useSendDeviceCommand } from "@/hooks/device";
import { useAllDevices } from "@/hooks/overview";
import { useCanOpen, useMenuSections } from "@/hooks/permission";
import { useIsDark } from "@/hooks/useIsDark";
import { useCommandPalette } from "@/store/commandPaletteStore";
import useDashboardStore from "@/store/dashboardStore";
import { Command } from "cmdk";
import {
  Camera,
  type LucideIcon,
  Monitor,
  Moon,
  Plus,
  Power,
  RefreshCw,
  Search,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const RECENT_KEY = "recent_searches_v2";
const MAX_RECENT = 5;

const readRecent = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") as { path?: string }[];
    return saved.map((r) => r.path).filter((p): p is string => !!p);
  } catch {
    return [];
  }
};

interface Entry {
  id: string;
  icon: LucideIcon;
  label: string;
  hint?: string;
  run: () => void;
}

export default function CommandPalette() {
  const { open, setOpen } = useCommandPalette();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useCommandPalette.getState().open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-[600px]"
      >
        <DialogTitle className="sr-only">Tìm hoặc chạy lệnh</DialogTitle>
        <PaletteBody close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PaletteBody({ close }: { close: () => void }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const sections = useMenuSections();
  const canOpen = useCanOpen();
  const isDark = useIsDark();
  const updateSettings = useDashboardStore((s) => s.updateSettings);
  const { onSendCommand } = useSendDeviceCommand();
  const [query, setQuery] = useState("");
  const [recent] = useState(readRecent);

  const deviceList = ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.path;
  const playlistRoutes = ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER;
  const seeDevices = canOpen(deviceList);
  const devices = useAllDevices(seeDevices).data;

  const go = (path: string) => () => {
    const next = [path, ...recent.filter((p) => p !== path)].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next.map((p) => ({ path: p }))));
    navigate(path);
  };

  const pages = sections.flatMap((s) =>
    s.groups.flatMap((g) => g.items.map((item) => ({ item, section: s.label }))),
  );
  const pageEntry = ({ item, section }: (typeof pages)[number]): Entry => ({
    id: item.path,
    icon: item.icon,
    label: item.label,
    hint: section,
    run: go(item.path),
  });

  const searching = !!query.trim();
  const foundDevices = searching
    ? devices.filter((d) => matchesText(query, d.name, d.deviceCode, d.branch?.name)).slice(0, 5)
    : [];
  const best = foundDevices[0];

  const deviceEntries: Entry[] = foundDevices.map((d) => ({
    id: d.id,
    icon: Monitor,
    label: d.name,
    hint: [d.branch?.name, getDeviceStatus(d.status).name.toLowerCase()].filter(Boolean).join(", "),
    run: () => navigate(`${deviceList}/detail/${d.id}`),
  }));

  const commands: Entry[] = [];
  if (best) {
    commands.push(
      {
        id: "screenshot",
        icon: Camera,
        label: `Chụp màn hình ${best.name}`,
        run: () => void onSendCommand({ deviceId: best.id, commandType: "SCREENSHOT" }),
      },
      {
        id: "sync",
        icon: RefreshCw,
        label: `Đồng bộ ngay ${best.name}`,
        run: () => void onSendCommand({ deviceId: best.id, commandType: "SYNC_NOW" }),
      },
      {
        id: "reboot",
        icon: Power,
        label: `Khởi động lại ${best.name}`,
        run: () =>
          confirm({
            title: `Khởi động lại ${best.name}?`,
            message: `Màn hình sẽ tắt vài phút rồi tự phát lại. Nhịp gần nhất: ${formatTimeAgo(best.lastPingAt).toLowerCase()}.`,
            confirmText: "Khởi động lại",
            onConfirm: () => onSendCommand({ deviceId: best.id, commandType: "REBOOT" }),
          }),
      },
    );
  }

  const fixed: Entry[] = [
    ...(canOpen(playlistRoutes.path)
      ? [
          {
            id: "new-playlist",
            icon: Plus,
            label: "Tạo danh sách phát",
            run: go(playlistRoutes.children.ADD_PLAYLIST.path),
          },
        ]
      : []),
    ...(seeDevices
      ? [
          {
            id: "pair",
            icon: Plus,
            label: "Kết nối thiết bị",
            run: () => navigate(`${deviceList}?pair=1`),
          },
        ]
      : []),
    {
      id: "theme",
      icon: isDark ? Sun : Moon,
      label: isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối",
      run: () => updateSettings({ theme: isDark ? "light" : "dark" }),
    },
  ];
  commands.push(...fixed.filter((c) => !searching || matchesText(query, c.label)));

  const recentPages = recent.flatMap((path) => pages.filter((p) => p.item.path === path));
  const goTo = searching
    ? pages.filter((p) => matchesText(query, p.item.label, p.section))
    : pages.filter((p) => !recentPages.includes(p));

  const groups: { heading: string; entries: Entry[] }[] = [
    { heading: "Màn hình", entries: deviceEntries },
    { heading: "Gần đây", entries: searching ? [] : recentPages.map(pageEntry) },
    { heading: "Lệnh", entries: commands },
    { heading: "Đi tới", entries: goTo.map(pageEntry) },
  ];

  return (
    <Command shouldFilter={false} loop label="Tìm hoặc chạy lệnh">
      <div className="flex h-[52px] items-center gap-3 border-b border-border px-4">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <Command.Input
          autoFocus
          value={query}
          onValueChange={setQuery}
          placeholder="Tìm màn hình, trang hoặc lệnh"
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <span className="text-xs whitespace-nowrap text-muted-foreground">Esc để đóng</span>
      </div>
      <Command.List className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
        <Command.Empty className="py-10 text-center text-muted-foreground">
          Không có kết quả cho “{query.trim()}”
        </Command.Empty>
        {groups.map(
          ({ heading, entries }) =>
            entries.length > 0 && (
              <Command.Group
                key={heading}
                heading={heading}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                {entries.map(({ id, icon: Icon, label, hint, run }) => (
                  <Command.Item
                    key={id}
                    value={`${heading}-${id}`}
                    onSelect={() => {
                      close();
                      run();
                    }}
                    className="flex h-9 cursor-pointer items-center gap-3 rounded-md px-2 data-[selected=true]:bg-selected"
                  >
                    <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                    <span className="truncate font-medium">{label}</span>
                    {hint && (
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">{hint}</span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            ),
        )}
      </Command.List>
      <div className="flex gap-4 border-t border-border px-4 py-2 text-xs text-muted-foreground max-sm:hidden">
        <span>↑ ↓ để chọn</span>
        <span>Enter để mở</span>
      </div>
    </Command>
  );
}
