import { DailyLine } from "@/components/charts/DailyCharts";
import { availabilityDomain, percent } from "@/components/charts/percent";
import { Skeleton } from "@/components/ui/skeleton";
import { useDisplayAvailabilityTrend } from "@/hooks/display-availability";
import { useState } from "react";
import { lastDaysRange } from "./lastDays";

export default function AvailabilityTrend() {
  const [range] = useState(lastDaysRange);
  const { data, isLoading } = useDisplayAvailabilityTrend(range);
  if (isLoading) return <Skeleton className="h-40" />;
  const points = data.map((d) => ({ date: d.date, value: d.uptimeRate }));
  return (
    <DailyLine
      name="Tỷ lệ sẵn sàng"
      data={points}
      format={percent}
      domain={availabilityDomain(points)}
    />
  );
}
