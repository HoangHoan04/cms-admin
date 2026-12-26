import { ScreenPreview } from "@/components/common/LayoutPreview";
import { MediaThumb } from "@/components/media/MediaThumb";
import type { LayoutDto, MediaDto, PlaylistItemDto } from "@/dto";
import { useEffect, useRef } from "react";
import { itemAt, itemsOfZone } from "./playback";

interface PlaylistScreenProps {
  layout?: Pick<LayoutDto, "orientation" | "width" | "height" | "zonesJson"> | null;
  items: PlaylistItemDto[];
  /** Giây đang phát trong vòng */
  time?: number;
  playing?: boolean;
  activeZoneId?: string;
  onZoneClick?: (zoneId: string) => void;
  className?: string;
}

/** Màn hình ghép đủ các vùng, hiện đúng media tại thời điểm `time` */
export default function PlaylistScreen({
  layout,
  items,
  time = 0,
  playing = false,
  ...screen
}: PlaylistScreenProps) {
  const zoneContent = (zoneId: string) => {
    const current = itemAt(itemsOfZone(items, zoneId), time);
    if (!current?.item.media) {
      return (
        <span className="grid size-full place-items-center border border-dashed border-white/25 text-xs text-white/70">
          {current ? "Media đã bị xoá" : "Chưa có media"}
        </span>
      );
    }
    return (
      <ZoneMedia
        key={`${current.item.id}-${current.round}`}
        media={current.item.media}
        offset={current.offset}
        playing={playing}
      />
    );
  };
  return <ScreenPreview layout={layout} mediaOf={zoneContent} {...screen} />;
}

const SYNC_TOLERANCE_SECONDS = 1;

function ZoneMedia({
  media,
  offset,
  playing,
}: {
  media: MediaDto;
  offset: number;
  playing: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = media.fileType === "VIDEO";

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) void video.play().catch(() => undefined);
    else video.pause();
  }, [playing]);

  useEffect(() => {
    const video = videoRef.current;
    // Chỉ chỉnh khi lệch nhiều, ví dụ người dùng vừa tua
    if (video && Math.abs(video.currentTime - offset) > SYNC_TOLERANCE_SECONDS) {
      video.currentTime = offset;
    }
  }, [offset]);

  if (isVideo) {
    return (
      <video
        ref={videoRef}
        src={media.fileUrl}
        muted
        playsInline
        preload="auto"
        className="size-full object-contain"
      />
    );
  }
  if (media.fileType === "HTML5" && playing) {
    return (
      <iframe
        src={media.fileUrl}
        title={media.name}
        sandbox="allow-scripts"
        className="pointer-events-none size-full border-0 bg-white"
      />
    );
  }
  // Màn hình thật giữ nguyên tỉ lệ media và để đen phần thừa, bản xem trước phải giống vậy
  return (
    <MediaThumb
      media={media}
      width={1280}
      className="size-full bg-transparent object-contain"
      iconClassName="size-8"
    />
  );
}
