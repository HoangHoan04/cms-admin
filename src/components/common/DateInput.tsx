import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

dayjs.extend(customParseFormat);

const FORMAT = "DD/MM/YYYY";
const ACCEPTED = [FORMAT, "D/M/YYYY", "DDMMYYYY", "DD-MM-YYYY"];

interface DateInputProps {
  id?: string;
  label?: string;
  value?: string | Date | null;
  onChange: (value: Date | undefined) => void;
  disabled?: boolean;
  invalid?: boolean;
  disabledDate?: (date: Date) => boolean;
  className?: string;
}

const toText = (value: DateInputProps["value"]) => (value ? dayjs(value).format(FORMAT) : "");

/** Ô ngày: gõ trực tiếp dd/mm/yyyy hoặc chọn trên lịch */
export function DateInput({
  id,
  label = "Chọn ngày",
  value,
  onChange,
  disabled,
  invalid,
  disabledDate,
  className,
}: DateInputProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const selected = value ? dayjs(value).toDate() : undefined;

  const commit = () => {
    if (draft === null) return;
    const text = draft.trim();
    const parsed = dayjs(text, ACCEPTED, true);
    if (!text) onChange(undefined);
    else if (parsed.isValid() && !disabledDate?.(parsed.toDate())) onChange(parsed.toDate());
    setDraft(null);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <div className={cn("relative w-full", className)}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={label}
            className="absolute top-1/2 left-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/15"
          >
            <CalendarDays className="size-4" />
          </button>
        </PopoverTrigger>
        <Input
          id={id}
          inputMode="numeric"
          disabled={disabled}
          aria-invalid={invalid}
          value={draft ?? toText(value)}
          placeholder="dd/mm/yyyy"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="pl-9"
        />
      </div>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          startMonth={new Date(1940, 0)}
          endMonth={dayjs().add(10, "year").toDate()}
          selected={selected}
          defaultMonth={selected}
          disabled={disabledDate}
          onSelect={(date) => {
            onChange(date);
            setDraft(null);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
