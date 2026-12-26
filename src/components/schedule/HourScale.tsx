import type { ReactNode } from "react";

/** Thanh 24 giờ kèm vạch giờ, dùng trong biểu mẫu */
export function HourScale({ children }: { children: ReactNode }) {
  return (
    <div>
      {children}
      <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
        {["00", "06", "12", "18", "24"].map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
    </div>
  );
}
