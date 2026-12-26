import { Button } from "@/components/ui/button";
import { Pause, Play } from "lucide-react";
import type { ReactNode } from "react";
import { formatClock } from "@/common/helpers";

import type { usePlayback } from "./usePlayback";

/** Nút phát thử, thanh tua và thời gian */
export default function PlaybackBar({
  playback,
  duration,
  children,
}: {
  playback: ReturnType<typeof usePlayback>;
  duration: number;
  children?: ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-3">
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={!duration}
        aria-label={playback.playing ? "Tạm dừng" : "Phát thử"}
        onClick={playback.toggle}
      >
        {playback.playing ? <Pause /> : <Play />}
      </Button>
      <input
        type="range"
        aria-label="Vị trí phát"
        min={0}
        max={duration || 1}
        step={0.1}
        value={playback.time}
        disabled={!duration}
        onChange={(e) => playback.seek(Number(e.target.value))}
        className="h-1 min-w-0 flex-1 cursor-pointer accent-primary"
      />
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatClock(playback.time)} / {formatClock(duration)}
      </span>
      {children}
    </div>
  );
}
