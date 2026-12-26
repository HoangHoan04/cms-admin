import { slotRanges } from "@/common/helpers";
import type { PlaylistTargetDto } from "@/dto";
import { cn } from "@/lib/utils";

export interface DayBlock {
  key: string;
  label: string;
  title?: string;
  start: number;
  end: number;
  tone: "now" | "later" | "allDay";
  onClick?: () => void;
}

const blockTone: Record<DayBlock["tone"], string> = {
  now: "bg-primary text-primary-foreground",
  later: "bg-brand-soft text-brand-ink",
  allDay: "bg-muted text-ink-2",
};

/** Xếp các khối trùng giờ xuống hàng dưới để không che nhau */
const toLanes = (blocks: DayBlock[]) => {
  const lanes: DayBlock[][] = [];
  [...blocks]
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .forEach((block) => {
      const lane = lanes.find((l) => l[l.length - 1].end <= block.start);
      if (lane) lane.push(block);
      else lanes.push([block]);
    });
  return lanes;
};

/** Thanh 24 giờ của một nơi phát */
export function DayTrack({
  blocks,
  size = "md",
  className,
}: {
  blocks: DayBlock[];
  size?: "sm" | "md";
  className?: string;
}) {
  const lanes = toLanes(blocks);
  const laneClass = size === "sm" ? "h-5" : "h-7";

  return (
    <div
      className={cn(
        "relative flex w-full flex-col gap-px rounded-sm bg-surface-2 ring-1 ring-border ring-inset",
        className,
      )}
    >
      {[25, 50, 75].map((left) => (
        <span
          key={left}
          style={{ left: `${left}%` }}
          className="absolute inset-y-0 w-px bg-border"
        />
      ))}
      {!lanes.length && <div className={laneClass} />}
      {lanes.map((lane, i) => (
        <div key={i} className={cn("relative", laneClass)}>
          {lane.map((b) => {
            const style = {
              left: `${(b.start / 24) * 100}%`,
              width: `${((b.end - b.start) / 24) * 100}%`,
            };
            const className = cn(
              "absolute inset-y-0 flex items-center overflow-hidden rounded-[3px] px-1.5 text-left text-xs font-medium",
              blockTone[b.tone],
              b.onClick && "cursor-pointer hover:brightness-95",
            );
            const label = <span className="truncate">{b.label}</span>;
            return b.onClick ? (
              <button
                key={b.key}
                type="button"
                title={b.title}
                style={style}
                onClick={b.onClick}
                className={className}
              >
                {label}
              </button>
            ) : (
              <span key={b.key} title={b.title} style={style} className={className}>
                {label}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Thanh nhỏ chỉ vị trí của khung giờ trong ngày */
export function MiniDayTrack({
  slot,
  className,
}: {
  slot?: PlaylistTargetDto["timeSlot"] | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block h-2.5 w-20 shrink-0 overflow-hidden rounded-[3px] bg-surface-2 ring-1 ring-border ring-inset",
        className,
      )}
    >
      {[25, 50, 75].map((left) => (
        <span
          key={left}
          style={{ left: `${left}%` }}
          className="absolute inset-y-0 w-px bg-border"
        />
      ))}
      {slotRanges(slot).map(([a, b]) => (
        <span
          key={a}
          style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%` }}
          className="absolute inset-y-0 rounded-[2px] bg-primary"
        />
      ))}
    </span>
  );
}
