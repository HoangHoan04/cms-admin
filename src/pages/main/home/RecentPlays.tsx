import { formatTime } from "@/common/helpers";
import { MediaCell } from "@/components/media/MediaThumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useSelectBoxMedia } from "@/hooks/media";
import { usePaginationProofOfPlay } from "@/hooks/proof-of-play";

const LATEST = { skip: 0, take: 6, where: {} };

export default function RecentPlays() {
  const { data, isLoading } = usePaginationProofOfPlay(LATEST);
  const { data: medias } = useSelectBoxMedia();

  if (isLoading) return <Skeleton className="h-40" />;
  if (!data.length) return <p className="text-muted-foreground">Chưa có lượt phát nào.</p>;

  return (
    <ul>
      {data.map((p) => {
        const media = medias?.find((m) => m.id === p.mediaId) ?? p.media;
        return (
          <li
            key={p.id}
            className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-2"
          >
            <MediaCell media={media} />
            <span className="truncate text-ink-2">{p.device?.name}</span>
            <time dateTime={p.playedAt} className="text-ink-2 tabular-nums">
              {formatTime(p.playedAt, "HH:mm:ss")}
            </time>
          </li>
        );
      })}
    </ul>
  );
}
