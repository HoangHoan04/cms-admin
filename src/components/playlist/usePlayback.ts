import { useCallback, useEffect, useState } from "react";

const TICK_MS = 100;

/** Đồng hồ phát thử, tự quay lại đầu khi hết vòng */
export const usePlayback = (duration: number, autoPlay = false) => {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);

  useEffect(() => {
    if (!playing || !duration) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const step = (now - last) / 1000;
      last = now;
      setTime((t) => (t + step) % duration);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [playing, duration]);

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  return { time: duration ? Math.min(time, duration) : 0, playing, toggle, seek: setTime };
};
