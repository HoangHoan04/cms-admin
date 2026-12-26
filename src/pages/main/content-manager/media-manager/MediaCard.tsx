import { formatClock, formatFileSize } from "@/common/helpers";
import { MediaThumb } from "@/components/media/MediaThumb";
import { mediaTypes } from "@/components/media/mediaTypes";
import type { MediaDto } from "@/dto";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export default function MediaCard({
  media,
  menu,
  selected,
  onOpen,
}: {
  media: MediaDto;
  menu: ReactNode;
  selected: boolean;
  onOpen: () => void;
}) {
  const { label, icon: Icon } = mediaTypes[media.fileType];
  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-lg border bg-background",
        selected ? "border-primary ring-1 ring-primary" : "border-border hover:border-line-strong",
        media.isDeleted && "opacity-60",
      )}
    >
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="relative block">
          <MediaThumb media={media} className="aspect-video w-full" iconClassName="size-7" />
          {!!media.duration && (
            <span className="absolute right-1.5 bottom-1.5 rounded-sm bg-black/70 px-1.5 text-xs text-white tabular-nums">
              {formatClock(media.duration)}
            </span>
          )}
        </span>
        <span className="block px-3 pt-2 pr-10 pb-2.5">
          <span className="block truncate font-semibold">{media.name}</span>
          <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Icon className="size-3.5" />
            {label}, {media.fileSize ? formatFileSize(media.fileSize) : "trực tuyến"}
          </span>
        </span>
      </button>
      <div className="absolute right-1.5 bottom-3">{menu}</div>
    </article>
  );
}
