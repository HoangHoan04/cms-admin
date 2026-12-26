import { DailyBars } from "@/components/charts/DailyCharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useProofOfPlayDailyTrend } from "@/hooks/proof-of-play";
import { useState } from "react";
import { fillLastDays, lastDaysRange } from "./lastDays";

export default function PlayTrend() {
  const [range] = useState(lastDaysRange);
  const { data, isLoading } = useProofOfPlayDailyTrend(range);
  if (isLoading) return <Skeleton className="h-40" />;
  return (
    <DailyBars
      name="Lượt phát"
      data={fillLastDays(data.map((d) => ({ date: d.date, value: d.count })))}
    />
  );
}
