import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { type Option, OptionList } from "./OptionList";

interface BaseProps {
  id?: string;
  label: string;
  options: Option[];
  placeholder?: string;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

interface SingleProps extends BaseProps {
  multiple?: false;
  value: unknown;
  /** Cho phép xoá lựa chọn về rỗng */
  clearable?: boolean;
  onChange: (value: unknown) => void;
}

interface MultiProps extends BaseProps {
  multiple: true;
  value: unknown[] | undefined;
  clearable?: boolean;
  onChange: (value: unknown[]) => void;
}

const same = (a: unknown, b: unknown) => a !== undefined && a !== null && String(a) === String(b);

export function SelectBox(props: SingleProps | MultiProps) {
  const { id, label, options, placeholder, loading, disabled, invalid, className } = props;
  const [open, setOpen] = useState(false);

  const picked = props.multiple
    ? options.filter((o) => props.value?.some((v) => same(v, o.value)))
    : options.filter((o) => same(props.value, o.value));

  const showClear = !props.multiple && props.clearable && picked.length > 0 && !disabled;

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <div className={cn("relative w-full", className)}>
        <PopoverTrigger asChild>
          <button
            id={id}
            aria-label={
              picked.length ? `${label}: ${picked.map((o) => o.label).join(", ")}` : label
            }
            type="button"
            disabled={disabled}
            aria-invalid={invalid}
            className={cn(
              "flex min-h-9 w-full items-center gap-2 rounded-md border border-input bg-background px-2.5 py-1 text-left outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted-foreground aria-invalid:border-destructive",
              open && "border-ring ring-3 ring-ring/15",
            )}
          >
            {props.multiple && picked.length ? (
              <span className="flex min-w-0 flex-1 flex-wrap gap-1">
                {picked.map((o) => (
                  <span
                    key={String(o.value)}
                    className="flex h-6 items-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium"
                  >
                    {o.label}
                    <span
                      role="button"
                      aria-label={`Bỏ ${o.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onChange((props.value ?? []).filter((v) => !same(v, o.value)));
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </span>
                  </span>
                ))}
              </span>
            ) : (
              <span
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-2",
                  !picked.length && "text-muted-foreground",
                )}
              >
                {picked[0]?.icon && (
                  <span className="shrink-0 text-muted-foreground [&_svg]:size-4">
                    {picked[0].icon}
                  </span>
                )}
                <span className="truncate">
                  {picked[0]?.label ?? (loading ? "Đang tải" : (placeholder ?? "Chọn"))}
                </span>
              </span>
            )}
            {!showClear && <ChevronDown className="size-4 shrink-0 text-muted-foreground" />}
          </button>
        </PopoverTrigger>
        {showClear && (
          <button
            type="button"
            aria-label={`Bỏ chọn ${label}`}
            onClick={() => props.onChange(undefined as never)}
            className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-48 gap-0 p-1"
      >
        <OptionList
          label={label}
          options={options}
          value={props.value}
          multiple={props.multiple}
          onChange={(v) => {
            props.onChange(v as never);
            if (!props.multiple) setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
