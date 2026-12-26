import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export default function RailButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "relative flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-selected hover:text-foreground data-[state=open]:bg-selected [&>svg]:size-[18px] [&>svg]:stroke-[1.75]",
        className,
      )}
      {...props}
    />
  );
}
