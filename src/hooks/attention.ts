import { ROUTES } from "@/common/constants";
import { formatTimeAgo } from "@/common/helpers";
import type { Tone } from "@/components/ui/status-tag";
import { BadgeCheck, CircleAlert, ListVideo, type LucideIcon, Siren, WifiOff } from "lucide-react";
import { useCanOpen } from "./permission";
import { useActiveEmergencies, useAllDevices, usePendingPlaylists } from "./overview";

export interface AttentionItem {
  key: string;
  tone: Tone;
  icon: LucideIcon;
  title: string;
  detail: string;
  action: string;
  path: string;
}

const { DEVICE_MANAGER, CAMPAIGN_MANAGER } = ROUTES.MAIN;

/** Những việc cần người vận hành xử lý. Dùng cho chuông báo và trang Tổng quan. */
export const useAttention = () => {
  const canOpen = useCanOpen();
  const seeDevices = canOpen(DEVICE_MANAGER.children.DEVICE_LIST.path);
  const seePending = canOpen(DEVICE_MANAGER.children.DEVICE_PENDING.path);
  const seePlaylists = canOpen(CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.path);
  const seeEmergency = canOpen(CAMPAIGN_MANAGER.children.EMERGENCY.path);

  const devices = useAllDevices(seeDevices || seePending);
  const playlists = usePendingPlaylists(seePlaylists);
  const emergencies = useActiveEmergencies(seeEmergency);

  const items: AttentionItem[] = [];
  const byStatus = (status: string) => devices.data.filter((d) => d.status === status);
  const deviceList = DEVICE_MANAGER.children.DEVICE_LIST.path;

  if (emergencies.data.length) {
    items.push({
      key: "emergency",
      tone: "bad",
      icon: Siren,
      title: `${emergencies.data.length} đợt khẩn cấp đang phát`,
      detail: emergencies.data[0].message || emergencies.data[0].media?.name || "",
      action: "Xem",
      path: CAMPAIGN_MANAGER.children.EMERGENCY.path,
    });
  }

  if (seeDevices) {
    const errors = byStatus("ERROR");
    errors.slice(0, 3).forEach((d) =>
      items.push({
        key: d.id,
        tone: "bad",
        icon: CircleAlert,
        title: `${d.name} báo lỗi`,
        detail: [
          d.branch?.name,
          d.lastPingAt && `nhịp cuối ${formatTimeAgo(d.lastPingAt).toLowerCase()}`,
        ]
          .filter(Boolean)
          .join(", "),
        action: "Xem",
        path: `${deviceList}/detail/${d.id}`,
      }),
    );
    if (errors.length > 3) {
      items.push({
        key: "more-errors",
        tone: "bad",
        icon: CircleAlert,
        title: `${errors.length - 3} màn hình khác cũng báo lỗi`,
        detail: "Mở danh sách để xem đủ",
        action: "Xem",
        path: `${deviceList}?status=ERROR`,
      });
    }
  }

  const pendingDevices = seePending ? byStatus("PENDING_ACTIVATION") : [];
  if (pendingDevices.length) {
    const newest = pendingDevices[0];
    items.push({
      key: "pending-devices",
      tone: "warn",
      icon: BadgeCheck,
      title: `${pendingDevices.length} thiết bị chờ kích hoạt`,
      detail: `Mới nhất: ${[newest.deviceCode, newest.branch?.name].filter(Boolean).join(", ")}`,
      action: "Duyệt",
      path: DEVICE_MANAGER.children.DEVICE_PENDING.path,
    });
  }

  if (playlists.total) {
    items.push({
      key: "pending-playlists",
      tone: "warn",
      icon: ListVideo,
      title: `${playlists.total} danh sách phát chờ duyệt`,
      detail: playlists.data
        .slice(0, 2)
        .map((p) => p.name)
        .join(", "),
      action: "Duyệt",
      path: `${CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.path}?approvalStatus=PENDING_APPROVAL`,
    });
  }

  const offline = seeDevices ? byStatus("OFFLINE") : [];
  if (offline.length) {
    const longest = [...offline]
      .filter((d) => d.lastPingAt)
      .sort((a, b) => +new Date(a.lastPingAt!) - +new Date(b.lastPingAt!))[0];
    items.push({
      key: "offline",
      tone: "off",
      icon: WifiOff,
      title: `${offline.length} màn hình ngoại tuyến`,
      detail: longest ? `Lâu nhất: ${longest.name}, ${formatTimeAgo(longest.lastPingAt)}` : "",
      action: "Xem",
      path: `${deviceList}?status=OFFLINE`,
    });
  }

  return {
    items,
    isLoading: devices.isLoading || playlists.isLoading,
    pendingDevices: pendingDevices.length,
    pendingPlaylists: playlists.total,
  };
};
