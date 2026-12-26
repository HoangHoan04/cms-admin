import { matchesText } from "@/common/helpers";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";
import { type ReactNode, useState } from "react";

export interface Option {
  value: string | number | boolean;
  label: string;
  /** Dòng phụ dưới nhãn */
  description?: string;
  icon?: ReactNode;
}

/** Chuyển dữ liệu `{ id, name }` của các API chọn nhanh thành lựa chọn */
export const toOptions = (items?: { id: string; name: string }[] | null): Option[] =>
  items?.map((i) => ({ value: i.id, label: i.name })) ?? [];

const LONG_LIST = 8;

interface OptionListProps {
  label: string;
  options: Option[];
  value: unknown;
  multiple?: boolean;
  onChange: (value: unknown) => void;
}

/** Danh sách lựa chọn trong khung nổi, có ô tìm khi danh sách dài */
export function OptionList({ label, options, value, multiple, onChange }: OptionListProps) {
  const [query, setQuery] = useState("");
  const shown = options.filter((o) => matchesText(query, o.label, o.description));
  const picked = multiple ? ((value as unknown[] | undefined) ?? []) : [value];

  const toggle = (v: Option["value"]) => {
    if (!multiple) return onChange(v);
    onChange(picked.includes(v) ? picked.filter((p) => p !== v) : [...picked, v]);
  };

  return (
    <div className="flex min-h-0 flex-col">
      {options.length > LONG_LIST && (
        <Input
          autoFocus
          value={query}
          placeholder="Tìm"
          aria-label={`Tìm ${label}`}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-1 h-7"
        />
      )}
      <div
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple}
        className="max-h-64 overflow-y-auto"
      >
        {shown.map((o) => {
          const selected = picked.some((p) => p !== undefined && String(p) === String(o.value));
          return (
            <button
              key={String(o.value)}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => toggle(o.value)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:bg-muted"
            >
              {multiple && <Checkbox checked={selected} tabIndex={-1} aria-hidden />}
              {o.icon}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{o.label}</span>
                {o.description && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {o.description}
                  </span>
                )}
              </span>
              {!multiple && selected && <Check className="size-3.5 shrink-0 text-primary" />}
            </button>
          );
        })}
        {!shown.length && (
          <p className="px-2 py-3 text-center text-muted-foreground">Không có lựa chọn</p>
        )}
      </div>
    </div>
  );
}
