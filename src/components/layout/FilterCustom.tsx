import { type Option, OptionList } from "@/components/common/OptionList";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { TableList } from "@/hooks/table-list";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { ChevronDown, Search, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { usePageSlots } from "./pageSlots";

export interface FilterField {
  key: string;
  label: string;
  /**
   * `search` là ô tìm kiếm: đứng đầu danh sách thì nằm bên trái, đứng cuối thì nằm bên phải.
   * Các loại khác là nút lọc.
   */
  type: "search" | "text" | "select" | "multiSelect" | "date" | "dateRange";
  placeholder?: string;
  options?: Option[];
}

interface FilterCustomProps {
  fields: FilterField[];
  list: Pick<TableList<never>, "clear"> & { filter: object; setFilter: (patch: never) => void };
  /** Nội dung đứng đầu thanh, ví dụ các nhóm chọn nhanh */
  start?: ReactNode;
  /** Nội dung thêm ở cuối thanh, bên phải */
  end?: ReactNode;
  className?: string;
}

const TYPING_DELAY_MS = 350;

export default function FilterCustom({ fields, list, start, end, className }: FilterCustomProps) {
  const slots = usePageSlots();
  const filter = list.filter as Record<string, unknown>;
  const change = (key: string) => (value: unknown) => list.setFilter({ [key]: value } as never);

  const searchFirst = fields[0]?.type === "search";
  const render = (field: FilterField) =>
    field.type === "search" ? (
      <SearchBox
        key={field.key}
        value={(filter[field.key] as string) ?? ""}
        placeholder={field.placeholder ?? field.label}
        onChange={change(field.key)}
      />
    ) : (
      <FilterChip
        key={field.key}
        field={field}
        value={filter[field.key]}
        onChange={change(field.key)}
      />
    );

  const right = searchFirst ? [] : fields.filter((f) => f.type === "search");
  const left = fields.filter((f) => !right.includes(f));

  return (
    <div
      className={cn(
        "flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border px-5 py-2",
        className,
      )}
    >
      {start}
      {left.map(render)}
      <div className="ml-auto flex items-center gap-2 max-sm:w-full">
        {right.map(render)}
        {end}
        <div ref={slots?.setToolbarEnd} className="flex items-center gap-2 empty:hidden" />
      </div>
    </div>
  );
}

export function SearchBox({
  value,
  placeholder,
  onChange,
  className,
}: {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  // Giá trị bị đổi từ bên ngoài, ví dụ bấm "Xoá bộ lọc"
  if (value !== synced) {
    setSynced(value);
    setText(value);
  }

  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onChange(text), TYPING_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <div className={cn("relative w-60 max-sm:flex-1", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={placeholder}
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        className="h-7 pr-2 pl-8"
      />
    </div>
  );
}

const DATE = "DD/MM/YYYY";

const describe = (field: FilterField, value: unknown): string => {
  if (value === undefined || value === null || value === "") return "";
  const labelOf = (v: unknown) =>
    field.options?.find((o) => String(o.value) === String(v))?.label ?? String(v);
  switch (field.type) {
    case "multiSelect": {
      const list = value as unknown[];
      if (!list.length) return "";
      return list.length > 2 ? `${list.length} mục` : list.map(labelOf).join(", ");
    }
    case "select":
      return labelOf(value);
    case "date":
      return dayjs(value as string).format(DATE);
    case "dateRange": {
      const [from, to] = value as [string?, string?];
      if (!from) return "";
      return !to || from === to
        ? dayjs(from).format(DATE)
        : `${dayjs(from).format("DD/MM")} đến ${dayjs(to).format(DATE)}`;
    }
    default:
      return String(value);
  }
};

export function FilterChip({
  field,
  value,
  onChange,
  clearable = true,
}: {
  field: FilterField;
  value: unknown;
  onChange: (value: unknown) => void;
  clearable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const summary = describe(field, value);
  const pick = (next: unknown) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="flex h-7 max-w-full items-center rounded-md border border-line-strong bg-background hover:bg-surface-2">
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex h-full min-w-0 items-center gap-1.5 rounded-md pl-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/15",
              summary && clearable ? "pr-1" : "pr-2",
            )}
          >
            <span className="shrink-0 text-ink-2">{summary ? `${field.label}:` : field.label}</span>
            {summary && <span className="truncate font-medium">{summary}</span>}
            {!(summary && clearable) && (
              <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
            )}
          </button>
        </PopoverTrigger>
        {summary && clearable && (
          <button
            type="button"
            aria-label={`Bỏ lọc ${field.label}`}
            onClick={() => onChange(undefined)}
            className="grid h-full w-6 place-items-center rounded-r-md text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <PopoverContent
        align="start"
        className={cn("gap-0 p-1", field.type.startsWith("date") ? "w-auto" : "w-60")}
      >
        {field.type === "text" && (
          <TextFilter
            field={field}
            value={(value as string) ?? ""}
            onSubmit={(text) => pick(text || undefined)}
          />
        )}
        {(field.type === "select" || field.type === "multiSelect") && (
          <OptionList
            label={field.label}
            options={field.options ?? []}
            multiple={field.type === "multiSelect"}
            value={value}
            onChange={field.type === "select" ? pick : onChange}
          />
        )}
        {field.type === "date" && (
          <Calendar
            mode="single"
            selected={value ? dayjs(value as string).toDate() : undefined}
            defaultMonth={value ? dayjs(value as string).toDate() : undefined}
            onSelect={(d) => pick(d ? dayjs(d).format("YYYY-MM-DD") : undefined)}
          />
        )}
        {field.type === "dateRange" && (
          <RangeFilter value={value as [string, string] | undefined} onChange={pick} />
        )}
      </PopoverContent>
    </Popover>
  );
}

function TextFilter({
  field,
  value,
  onSubmit,
}: {
  field: FilterField;
  value: string;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState(value);
  return (
    <form
      className="flex gap-2 p-1"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(text.trim());
      }}
    >
      <Input
        autoFocus
        value={text}
        aria-label={field.label}
        placeholder={field.placeholder}
        onChange={(e) => setText(e.target.value)}
        className="h-7"
      />
      <Button type="submit" size="sm">
        Lọc
      </Button>
    </form>
  );
}

const iso = (d: dayjs.Dayjs | Date) => dayjs(d).format("YYYY-MM-DD");
const lastDays = (n: number): [string, string] => [
  iso(dayjs().subtract(n - 1, "day")),
  iso(dayjs()),
];

function RangeFilter({
  value,
  onChange,
}: {
  value: [string, string] | undefined;
  onChange: (value: [string, string] | undefined) => void;
}) {
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({
    from: value?.[0] ? dayjs(value[0]).toDate() : undefined,
    to: value?.[1] ? dayjs(value[1]).toDate() : undefined,
  });
  const presets: [string, [string, string]][] = [
    ["Hôm nay", lastDays(1)],
    ["7 ngày qua", lastDays(7)],
    ["30 ngày qua", lastDays(30)],
    ["Tháng này", [iso(dayjs().startOf("month")), iso(dayjs())]],
  ];

  return (
    <div className="flex max-sm:flex-col">
      <div className="flex flex-col gap-0.5 border-border p-1 max-sm:flex-row max-sm:flex-wrap sm:w-32 sm:border-r">
        {presets.map(([label, preset]) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange(preset)}
            className="rounded-sm px-2 py-1.5 text-left hover:bg-muted"
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        <Calendar
          mode="range"
          selected={{ from: range.from, to: range.to }}
          defaultMonth={range.from}
          onSelect={(r) => setRange({ from: r?.from, to: r?.to })}
        />
        <div className="flex justify-end px-3 pb-2">
          <Button
            size="sm"
            disabled={!range.from}
            onClick={() => range.from && onChange([iso(range.from), iso(range.to ?? range.from)])}
          >
            Áp dụng
          </Button>
        </div>
      </div>
    </div>
  );
}
