import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";
import { useMemo, useState } from "react";

const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));

const MINUTES = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0"));

export function TimePicker({
  value,
  onChange,
  label,
  disabled = false,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const [selectedHour, selectedMinute] = useMemo(() => {
    if (!value) return ["", ""];
    const [h, m] = value.split(":");
    return [h, m];
  }, [value]);

  const handleSelectHour = (h: string) => {
    if (disabled) return;
    const m = selectedMinute || MINUTES[0];
    onChange(`${h}:${m}`);
  };

  const handleSelectMinute = (m: string) => {
    if (disabled) return;
    const h = selectedHour || HOURS[0];
    onChange(`${h}:${m}`);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-9 min-w-0 flex-1 justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <Clock className="size-4 text-muted-foreground" />
          {value || label || "Chọn giờ"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-36 p-0" align="start">
        <div
          className="flex divide-x"
          onWheelCapture={(e) => {
            e.stopPropagation();
          }}
        >
          <div
            data-scroll-lock-ignore
            className="h-60 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-1 no-scrollbar"
          >
            {HOURS.map((h) => (
              <Button
                key={h}
                variant={selectedHour === h ? "default" : "ghost"}
                size="sm"
                className="w-full justify-center"
                disabled={disabled}
                onClick={() => handleSelectHour(h)}
              >
                {h}
              </Button>
            ))}
          </div>

          <div
            data-scroll-lock-ignore
            className="h-60 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-1 no-scrollbar"
          >
            {MINUTES.map((m) => (
              <Button
                key={m}
                variant={selectedMinute === m ? "default" : "ghost"}
                size="sm"
                className="w-full justify-center"
                disabled={disabled}
                onClick={() => handleSelectMinute(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
