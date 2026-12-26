import { ROUTES } from "@/common/constants";
import { EmptyState } from "@/components/common/EmptyState";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { useCanOpen } from "@/hooks/permission";
import { useUser } from "@/store/authStore";
import { ArrowRight, Hand, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import AttentionList from "./AttentionList";
import AvailabilityTrend from "./AvailabilityTrend";
import FleetStatus from "./FleetStatus";
import PlayTrend from "./PlayTrend";
import RecentPlays from "./RecentPlays";
import TodaySchedule from "./TodaySchedule";

const { DEVICE_MANAGER, CAMPAIGN_MANAGER, REPORTS_MANAGER } = ROUTES.MAIN;
const { DEVICE_LIST } = DEVICE_MANAGER.children;
const { PLAYLIST_MANAGER, SCHEDULE_MANAGER } = CAMPAIGN_MANAGER.children;
const { DISPLAY_AVAILABILITY, PLAY_LOG } = REPORTS_MANAGER.children;

export default function HomePage() {
  const user = useUser();
  const canOpen = useCanOpen();
  const see = {
    devices: canOpen(DEVICE_LIST.path),
    playlists: canOpen(PLAYLIST_MANAGER.path),
    schedule: canOpen(SCHEDULE_MANAGER.path),
    availability: canOpen(DISPLAY_AVAILABILITY.path),
    plays: canOpen(PLAY_LOG.path),
  };

  if (!Object.values(see).some(Boolean)) {
    return (
      <BaseView>
        <EmptyState
          icon={Hand}
          title={`Chào ${user?.fullName || user?.username || "bạn"}`}
          description="Chọn một mục trong menu bên trái để bắt đầu."
        />
      </BaseView>
    );
  }

  const left = [
    see.schedule && (
      <Block
        key="schedule"
        title="Lịch phát hôm nay"
        link={{ to: SCHEDULE_MANAGER.path, label: "Mở lịch phát" }}
      >
        <TodaySchedule />
      </Block>
    ),
    see.availability && (
      <Block key="availability" title="Tỷ lệ sẵn sàng 7 ngày">
        <AvailabilityTrend />
      </Block>
    ),
    see.plays && (
      <Block key="plays" title="Lượt phát theo ngày">
        <PlayTrend />
      </Block>
    ),
  ].filter(Boolean);

  return (
    <BaseView
      actions={
        <>
          {see.devices && (
            <Button variant="outline" asChild>
              <Link to={`${DEVICE_LIST.path}?pair=1`}>
                <Plus />
                Kết nối thiết bị
              </Link>
            </Button>
          )}
          {see.playlists && (
            <Button asChild>
              <Link to={PLAYLIST_MANAGER.children.ADD_PLAYLIST.path}>
                <Plus />
                Tạo danh sách phát
              </Link>
            </Button>
          )}
        </>
      }
    >
      {see.devices && <FleetStatus />}
      <div className="grid flex-1 content-start lg:grid-cols-2 lg:content-stretch">
        {left.length > 0 && (
          <div className="flex min-w-0 flex-col gap-7 border-border p-5 lg:border-r">{left}</div>
        )}
        <div className="flex min-w-0 flex-col gap-7 p-5">
          <Block title="Cần xử lý">
            <AttentionList />
          </Block>
          {see.plays && (
            <Block title="Vừa phát" link={{ to: PLAY_LOG.path, label: "Lịch sử phát" }}>
              <RecentPlays />
            </Block>
          )}
        </div>
      </div>
    </BaseView>
  );
}

function Block({
  title,
  link,
  children,
}: {
  title: string;
  link?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex h-6 items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {link && (
          <Link
            to={link.to}
            className="flex items-center gap-1.5 font-medium text-brand-ink hover:underline"
          >
            {link.label}
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
