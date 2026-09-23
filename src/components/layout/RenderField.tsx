import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TimePicker } from "@/components/ui/time-picker";
import { cn } from "@/lib/utils";
import { useToast } from "@/store/toastStore";
import dayjs from "dayjs";
import { CalendarIcon, Check, ChevronDownIcon, X } from "lucide-react";
import { useTheme } from "next-themes";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import FileUploadCustom from "./FileUpload";
import type { FormField } from "./FormCustom";

const isDeepEqual = (a: any, b: any) => {
  if (a === b) return true;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
};

const RequiredLabel = memo(({ label, required }: { label: string; required?: boolean }) => (
  <label className="mb-2 block text-sm font-medium">
    {label}
    {required && <span className="ml-1 text-red-500">*</span>}
  </label>
));

function formatTimePickerValue(value: unknown): string {
  if (value == null || value === "") return "";
  if (typeof value === "string") {
    if (value.includes("T")) return dayjs(value).format("HH:mm");
    return value;
  }
  if (value instanceof Date) return dayjs(value).format("HH:mm");
  return String(value);
}
const CustomDateTimePicker = memo(
  ({
    field,
    value,
    onChange,
    commonProps,
  }: {
    field: FormField;
    value: any;
    onChange: (key: string, value: any) => void;
    commonProps: { style: React.CSSProperties; disabled?: boolean };
  }) => {
    const parsed = value != null ? dayjs(value as string | number | Date) : null;
    const dateSelected = parsed?.isValid() ? parsed.toDate() : undefined;
    const timeStr = parsed?.isValid() ? parsed.format("HH:mm") : "";

    const [dateOpen, setDateOpen] = useState(false);

    const mergeDateTime = (nextDate?: Date, nextTime?: string) => {
      const d = nextDate || dateSelected || new Date();
      const t = nextTime || timeStr || "00:00";
      const combined = dayjs(`${dayjs(d).format("YYYY-MM-DD")}T${t}`);
      onChange(field.name, combined.isValid() ? combined.toDate() : undefined);
    };

    const dateLabel = dateSelected ? dayjs(dateSelected).format("DD/MM/YYYY") : "";

    return (
      <div className="flex w-full items-center gap-2" style={commonProps.style}>
        <div className="flex-1 min-w-0">
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                disabled={commonProps.disabled}
                className={cn(
                  "w-full justify-start text-left font-normal h-9 px-2.5 truncate",
                  !dateLabel && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 size-4 shrink-0" />
                <span className="truncate">
                  {dateLabel || field.rangePlaceholder?.[0] || "Chọn ngày"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateSelected}
                onSelect={(d) => {
                  setDateOpen(false);
                  if (!d) {
                    onChange(field.name, undefined);
                    return;
                  }
                  mergeDateTime(d, timeStr || "00:00");
                }}
                disabled={
                  field.disabledDate ? (dd: Date) => field.disabledDate!(dayjs(dd)) : undefined
                }
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex-1 min-w-0">
          <TimePicker
            value={timeStr}
            onChange={(t) => mergeDateTime(dateSelected, t || "00:00")}
            label={field.placeholder || "HH:mm"}
            disabled={commonProps.disabled ?? false}
          />
        </div>
      </div>
    );
  },
);

const CustomDateRangePicker = memo(
  ({
    field,
    value,
    onChange,
    commonProps,
  }: {
    field: FormField;
    value: any;
    onChange: (key: string, value: any) => void;
    commonProps: { style: React.CSSProperties; disabled?: boolean };
  }) => {
    const [open, setOpen] = useState(false);

    const range = (Array.isArray(value) ? value : [undefined, undefined]) as [unknown, unknown];
    const [startVal, endVal] = range;

    const from =
      startVal instanceof Date ? startVal : startVal ? dayjs(startVal as any).toDate() : undefined;
    const to = endVal instanceof Date ? endVal : endVal ? dayjs(endVal as any).toDate() : undefined;

    const fromLabel = from ? dayjs(from).format("DD/MM/YYYY") : "";
    const toLabel = to ? dayjs(to).format("DD/MM/YYYY") : "";

    const display =
      from && to
        ? `${fromLabel} - ${toLabel}`
        : from
          ? `${fromLabel} - ...`
          : field.placeholder || "Chọn khoảng ngày";

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={commonProps.disabled}
            className={cn(
              "w-full justify-start text-left font-normal h-9 px-2.5",
              !display && "text-muted-foreground",
            )}
            style={commonProps.style}
          >
            <CalendarIcon className="mr-2 size-4" />
            {display}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            numberOfMonths={2}
            selected={{ from, to } as any}
            onSelect={(next: any) => {
              const nextFrom = next?.from as Date | undefined;
              const nextTo = next?.to as Date | undefined;
              onChange(field.name, [nextFrom, nextTo]);
              if (nextFrom && nextTo) setOpen(false);
            }}
            disabled={field.disabledDate ? (d: Date) => field.disabledDate!(dayjs(d)) : undefined}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

const CustomCalendar = memo(
  ({
    field,
    value,
    onChange,
    commonProps,
  }: {
    field: FormField;
    value: any;
    onChange: (key: string, value: any) => void;
    commonProps: { style: React.CSSProperties; disabled?: boolean };
  }) => {
    const { showToast } = useToast();
    const lastToastRef = useRef<string>("");
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState(
      value ? dayjs(value as string | number | Date).format("DD/MM/YYYY") : "",
    );

    const handleRealtimeInput = (e: React.FormEvent<HTMLInputElement>) => {
      const target = e.target as HTMLInputElement;
      const inputType = (e.nativeEvent as InputEvent)?.inputType;
      if (inputType?.includes("delete") || inputType?.includes("remove")) {
        return;
      }

      const val = target.value;
      const digits = val.replace(/\D/g, "");

      let formatted = "";

      if (digits.length >= 2) {
        const dayStr = digits.substring(0, 2);
        const dayNum = parseInt(dayStr, 10);

        if (dayNum > 31 || dayNum === 0) {
          if (lastToastRef.current !== "day") {
            showToast({
              type: "error",
              title: "Ngày không hợp lệ",
              message: "Ngày phải nằm trong khoảng từ 01 đến 31",
            });
            lastToastRef.current = "day";
            setTimeout(() => (lastToastRef.current = ""), 2000);
          }
          formatted = digits.substring(0, 1);
          target.value = formatted;
          return;
        }

        formatted += dayStr;
        if (digits.length > 2) {
          formatted += "/";
        }
      } else {
        formatted = digits;
      }

      if (digits.length >= 4) {
        const monthStr = digits.substring(2, 4);
        const monthNum = parseInt(monthStr, 10);

        if (monthNum > 12 || monthNum === 0) {
          if (lastToastRef.current !== "month") {
            showToast({
              type: "error",
              title: "Tháng không hợp lệ",
              message: "Tháng phải nằm trong khoảng từ 01 đến 12",
            });
            lastToastRef.current = "month";
            setTimeout(() => (lastToastRef.current = ""), 2000);
          }
          formatted = formatted.substring(0, 3) + digits.substring(2, 3);
          target.value = formatted;
          return;
        }

        formatted += monthStr;
        if (digits.length > 4) {
          formatted += "/";
        }
      } else if (digits.length > 2) {
        formatted += digits.substring(2);
      }

      if (digits.length >= 5) {
        const yearStr = digits.substring(4, 8);
        formatted += yearStr;

        if (yearStr.length === 4) {
          const yearNum = parseInt(yearStr, 10);
          const currentYear = new Date().getFullYear();

          if (yearNum > currentYear || yearNum < 1900) {
            if (lastToastRef.current !== "year") {
              showToast({
                type: "error",
                title: "Năm không hợp lệ",
                message: `Năm không được lớn hơn năm hiện tại (${currentYear})`,
              });
              lastToastRef.current = "year";
              setTimeout(() => (lastToastRef.current = ""), 2000);
            }
            formatted = formatted.substring(0, 6) + yearStr.substring(0, 3);
            target.value = formatted;
            return;
          }

          const dayStr = digits.substring(0, 2);
          const monthStr = digits.substring(2, 4);
          const parsedObj = dayjs(`${yearStr}-${monthStr}-${dayStr}`);
          if (parsedObj.isValid()) {
            onChange(field.name, parsedObj.toDate());
            setInputValue(`${dayStr}/${monthStr}/${yearStr}`);
          }
        }
      }

      target.value = formatted;
    };

    const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const rawValue = e.target?.value;
      if (!rawValue) return;

      const digits = rawValue.replace(/\D/g, "");

      if (digits.length === 8) {
        const d = digits.substring(0, 2);
        const m = digits.substring(2, 4);
        const y = digits.substring(4, 8);

        const parsed = dayjs(`${y}-${m}-${d}`);
        if (parsed.isValid()) {
          onChange(field.name, parsed.toDate());
          setInputValue(`${d}/${m}/${y}`);
        }
      }
    };

    const handleSelect = (date: Date | undefined) => {
      if (date) {
        onChange(field.name, date);
        setInputValue(dayjs(date).format("DD/MM/YYYY"));
        setOpen(false);
      }
    };

    const date = value ? dayjs(value as string | number | Date).toDate() : undefined;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={commonProps.disabled}
            className={cn(
              "w-full justify-start text-left font-normal h-9 px-2.5",
              !inputValue && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 size-4" />
            {inputValue || field.placeholder || "DD/MM/YYYY"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-2 border-b border-border">
            <Input
              value={inputValue}
              onChange={handleRealtimeInput}
              onBlur={handleInputBlur}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") {
                  const syntheticEvent = {
                    target: e.currentTarget,
                  } as React.FocusEvent<HTMLInputElement>;
                  handleInputBlur(syntheticEvent);
                }
              }}
              placeholder="DD/MM/YYYY"
              className="h-8 text-sm"
            />
          </div>
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            disabled={field.disabledDate ? (d: Date) => field.disabledDate!(dayjs(d)) : undefined}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

const Editor = ({
  value,
  onTextChange,
  style,
  placeholder,
}: {
  value?: string;
  onTextChange?: (e: { htmlValue: string }) => void;
  style?: React.CSSProperties;
  placeholder?: string;
}) => {
  return (
    <Textarea
      value={String(value ?? "")}
      onChange={(e) => onTextChange?.({ htmlValue: e.target.value })}
      style={style}
      placeholder={placeholder}
    />
  );
};

interface FieldItemProps {
  field: FormField;
  value: any;
  onChange: (key: string, value: any) => void;
  setRef: (name: string, el: HTMLElement | null) => void;
  getValues: () => Record<string, any>;
  allValues?: Record<string, any>;
}

const FieldItem = memo(
  ({ field, value, onChange, setRef, getValues, allValues }: FieldItemProps) => {
    const { theme } = useTheme();

    const commonProps = {
      style: { width: "100%", ...(field.inputStyle || {}) },
      disabled: field.disabled,
    };

    const handleSetRef = (el: HTMLElement | null) => setRef(field.name, el);

    const selectOptions = useMemo(
      () =>
        field.options && field.options.length > 0
          ? field.options.map((o) => ({
              label: o.name,
              value: String(o.value ?? o.id ?? ""),
            }))
          : [{ label: "Không có lựa chọn", value: "" }],
      [field.options],
    );

    const multiselectOptions = useMemo(
      () =>
        field.options?.map((o) => ({
          label: o.name,
          value: String(o.value ?? o.id ?? ""),
        })) || [],
      [field.options],
    );

    switch (field.type) {
      case "input":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              value={String(value ?? "")}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );
      case "email":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              type="email"
              value={String(value ?? "")}
              placeholder={field.placeholder || "example@email.com"}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );

      case "phoneNumber":
        return (
          <div ref={handleSetRef} className="phone-input-container">
            <RequiredLabel label={field.label} required={field.required} />
            <PhoneInput
              country={"vn"}
              value={value as string}
              onChange={(phone) => onChange(field.name, phone)}
              inputStyle={{
                width: "100%",
                height: "45px",
                borderRadius: "6px",
                borderColor: theme === "dark" ? "#424b57" : "#ced4da",
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              buttonStyle={{
                borderColor: theme === "dark" ? "#424b57" : "#ced4da",
                backgroundColor: theme === "dark" ? "#262626" : "#f8f9fa",
              }}
              dropdownStyle={{
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              searchStyle={{
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              placeholder={field.placeholder || "Số điện thoại"}
              disabled={field.disabled}
              enableSearch={true}
            />
          </div>
        );
      case "textarea":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Textarea
              value={String(value ?? "")}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={4}
              {...commonProps}
            />
          </div>
        );
      case "tags": {
        const display = Array.isArray(value) ? value.join(", ") : String(value ?? "");
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              value={display}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );
      }
      case "json": {
        const display =
          value != null && typeof value === "object"
            ? JSON.stringify(value, null, 2)
            : String(value ?? "");
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Textarea
              value={display}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={6}
              {...commonProps}
            />
          </div>
        );
      }
      case "richtext":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Editor
              value={String(value ?? "")}
              onTextChange={(e) => onChange(field.name, e.htmlValue || "")}
              style={{ height: "350px" }}
              placeholder={field.placeholder}
            />
          </div>
        );
      case "number":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              type="number"
              value={(value ?? "") as string | number}
              min={field.min}
              max={field.max}
              step={field.step}
              onChange={(e) =>
                onChange(field.name, e.target.value === "" ? undefined : Number(e.target.value))
              }
              {...commonProps}
            />
          </div>
        );
      case "timePicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <TimePicker
              value={formatTimePickerValue(value)}
              onChange={(nextValue) => onChange(field.name, nextValue)}
              label={field.placeholder || "HH:mm"}
            />
          </div>
        );
      case "timeRangePicker": {
        const range = (Array.isArray(value) ? value : ["", ""]) as [string, string];
        const [startTime, endTime] = range;

        const updateRange = (index: 0 | 1, nextValue: string) => {
          const next: [string, string] =
            index === 0 ? [nextValue, endTime || ""] : [startTime || "", nextValue];
          onChange(field.name, next);
        };

        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <TimePicker
                  value={formatTimePickerValue(startTime)}
                  onChange={(v) => updateRange(0, v)}
                  label={field.rangePlaceholder?.[0] || "Bắt đầu"}
                />
              </div>
              <span className="text-sm text-muted-foreground">—</span>
              <div className="flex-1">
                <TimePicker
                  value={formatTimePickerValue(endTime)}
                  onChange={(v) => updateRange(1, v)}
                  label={field.rangePlaceholder?.[1] || "Kết thúc"}
                />
              </div>
            </div>
          </div>
        );
      }
      case "dateRangePicker": {
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <CustomDateRangePicker
              field={field}
              value={value}
              onChange={onChange}
              commonProps={commonProps}
            />
          </div>
        );
      }
      case "select": {
        const currentItem =
          selectOptions.find((opt) => String(opt.value) === String(value ?? "")) ?? null;

        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Combobox
              items={selectOptions}
              value={currentItem}
              onValueChange={(item) => onChange(field.name, item ? item.value : undefined)}
              disabled={field.disabled || field.loading}
              itemToStringLabel={(item) => item?.label ?? ""}
              isItemEqualToValue={(a, b) => String(a?.value ?? "") === String(b?.value ?? "")}
            >
              <ComboboxInput
                placeholder={field.loading ? "Đang tải dữ liệu..." : (field.placeholder ?? "Chọn...")}
                className="h-9"
              />
              <ComboboxContent>
                <ComboboxEmpty>Không có lựa chọn</ComboboxEmpty>
                <ComboboxList>
                  <ComboboxCollection>
                    {(item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
        );
      }
      case "multiselect": {
        const selected = (Array.isArray(value) ? value : []) as string[];

        const optionLabelMap = new Map(
          multiselectOptions.map((opt) => [String(opt.value), opt.label]),
        );

        const toggleOption = (optValue: string) => {
          const next = selected.includes(optValue)
            ? selected.filter((v: string) => v !== optValue)
            : [...selected, optValue];
          onChange(field.name, next);
        };

        const removeOption = (optValue: string, e: React.MouseEvent) => {
          e.stopPropagation();
          onChange(
            field.name,
            selected.filter((v: string) => v !== optValue),
          );
        };

        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  disabled={field.disabled}
                  className={cn(
                    "h-auto min-h-9 w-full justify-between px-2.5 py-1.5 text-sm font-normal",
                    selected.length === 0 && "text-muted-foreground",
                  )}
                >
                  {selected.length > 0 ? (
                    <div className="flex flex-1 flex-wrap gap-1">
                      {selected.map((v) => (
                        <span
                          key={v}
                          className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium"
                        >
                          {optionLabelMap.get(v) || v}
                          {!field.disabled && (
                            <span
                              role="button"
                              tabIndex={-1}
                              onClick={(e) => removeOption(v, e)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  removeOption(v, e as unknown as React.MouseEvent);
                                }
                              }}
                              className="rounded-full hover:bg-foreground/10"
                            >
                              <X className="size-3" />
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="truncate">{field.placeholder || "Chọn..."}</span>
                  )}
                  <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-2" align="start">
                <div className="space-y-1">
                  {multiselectOptions.map((opt) => {
                    const isSelected = selected.includes(String(opt.value));
                    return (
                      <label
                        key={String(opt.value)}
                        className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded-md cursor-pointer text-xs font-medium"
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleOption(String(opt.value))}
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        );
      }
      case "datePicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <CustomCalendar
              field={field}
              value={value}
              onChange={onChange}
              commonProps={commonProps}
            />
          </div>
        );
      case "dateTimePicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <CustomDateTimePicker
              field={field}
              value={value}
              onChange={onChange}
              commonProps={commonProps}
            />
          </div>
        );
      case "switch":
        return (
          <div className="flex items-center gap-2" ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Switch
              checked={!!value}
              onCheckedChange={(checked) => onChange(field.name, checked)}
              disabled={field.disabled}
            />
          </div>
        );
      case "checkbox":
        return (
          <div className="flex h-full items-center pt-8 gap-2" ref={handleSetRef}>
            <Checkbox
              id={field.name}
              checked={(value as boolean) || false}
              onCheckedChange={(checked) => onChange(field.name, checked)}
            />
            <label htmlFor={field.name} className="cursor-pointer select-none">
              {field.label}
              {field.required && <span className="ml-1 text-red-500">*</span>}
            </label>
          </div>
        );
      case "radioGroup":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <RadioGroup
              value={value as string | undefined}
              onValueChange={(val) => onChange(field.name, val)}
            >
              <div className="flex flex-wrap gap-3">
                {field.options?.map((opt) => (
                  <div key={String(opt.value)} className="flex items-center gap-2">
                    <RadioGroupItem value={String(opt.value)} id={`${field.name}_${opt.value}`} />
                    <label htmlFor={`${field.name}_${opt.value}`} className="cursor-pointer">
                      {opt.name}
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>
        );
      case "file":
      case "image":
        return (
          <div ref={handleSetRef} className="w-full">
            <FileUploadCustom
              label={field.label}
              required={field.required}
              initValue={value as string | null | undefined}
              onFileUploaded={(uploadedData) => {
                if (field.isSingle && uploadedData && !Array.isArray(uploadedData)) {
                  onChange(field.name, uploadedData.fileUrl);
                } else {
                  onChange(field.name, uploadedData);
                }
              }}
              type={field.type === "image" ? "image" : field.fileType || "all"}
              mode={field.isSingle ? "single" : "multi"}
              maxSize={field.maxSize || 10}
              disabled={field.disabled}
              className="w-full"
            />
          </div>
        );
      case "action":
        return (
          <div ref={handleSetRef}>
            <Button onClick={() => field.onAction?.(getValues())}>
              <Check className="size-4" />
              {field.buttonText || field.label || "Thực hiện"}
            </Button>
          </div>
        );
      case "tab":
        return (
          <div ref={handleSetRef} style={{ gridColumn: "span 24" }}>
            <Tabs defaultValue="0">
              <TabsList>
                {field.tabFields?.map((_, index) => (
                  <TabsTrigger key={index} value={String(index)}>
                    {index === 0 ? "Tiếng Việt" : "Tiếng Anh"}
                  </TabsTrigger>
                ))}
              </TabsList>
              {field.tabFields?.map((tabFields, index) => (
                <TabsContent key={index} value={String(index)}>
                  <div
                    className="grid gap-4"
                    style={{
                      gridTemplateColumns: "repeat(24, minmax(0, 1fr))",
                    }}
                  >
                    {tabFields.map((subField) => (
                      <div
                        key={subField.name}
                        style={{
                          gridColumn: subField.gridColumn || `span ${subField.col || 24}`,
                        }}
                      >
                        <FieldItem
                          field={subField}
                          value={allValues?.[subField.name]}
                          onChange={onChange}
                          setRef={setRef}
                          getValues={getValues}
                          allValues={allValues}
                        />
                      </div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        );
      case "custom":
        return field.render ? (
          <div>
            <RequiredLabel label={field.label} required={field.required} />
            {field.render({
              value,
              onChange: (val: any) => onChange(field.name, val),
            })}
          </div>
        ) : null;
      default:
        return null;
    }
  },
  (prev, next) => {
    if (prev.value !== next.value) return false;
    if (prev.field.label !== next.field.label) return false;
    if (prev.field.loading !== next.field.loading) return false;
    if (prev.field.placeholder !== next.field.placeholder) return false;
    if (prev.field.required !== next.field.required) return false;
    if (prev.field.disabled !== next.field.disabled) return false;
    if (prev.field.type !== next.field.type) return false;
    if (prev.field.defaultValue !== next.field.defaultValue) return false;
    if (prev.field.buttonLoading !== next.field.buttonLoading) return false;
    if (prev.field.buttonText !== next.field.buttonText) return false;
    if (prev.field.render !== next.field.render) return false;
    if (!isDeepEqual(prev.field.options, next.field.options)) return false;
    if (!isDeepEqual(prev.allValues, next.allValues)) return false;
    return true;
  },
);

function flattenFields(fields: FormField[]): FormField[] {
  const result: FormField[] = [];
  for (const field of fields) {
    if (field.type === "tab" && field.tabFields) {
      field.tabFields.forEach((tabFieldArray) => {
        result.push(...tabFieldArray);
      });
    } else {
      result.push(field);
    }
  }
  return result;
}

function normalizeValues(values: Record<string, any>, fields: FormField[]): Record<string, any> {
  const flatFields = flattenFields(fields);
  const result = { ...values };

  for (const field of flatFields) {
    if (
      field.type === "datePicker" ||
      field.type === "dateTimePicker" ||
      field.type === "dateRangePicker"
    ) {
      const val = result[field.name];
      if (field.type === "dateRangePicker" && Array.isArray(val)) {
        result[field.name] = val.map((item) => {
          if (item instanceof Date) return dayjs(item).toISOString();
          if (item && typeof item === "string") return item;
          return undefined;
        });
        continue;
      }
      if (val instanceof Date) {
        result[field.name] = dayjs(val).toISOString();
      } else if (val && typeof val === "string") {
        const d = dayjs(val);
        result[field.name] = d.isValid() ? d.toISOString() : val;
      } else if (val == null) {
        result[field.name] = undefined;
      }
    }

    if (field.type === "timePicker" || field.type === "timeRangePicker") {
      const val = result[field.name];
      if (field.type === "timeRangePicker" && Array.isArray(val)) {
        result[field.name] = val.map((item) => formatTimePickerValue(item));
        continue;
      }
      if (typeof val === "string" && val.includes("T")) {
        result[field.name] = formatTimePickerValue(val);
      }
    }

    if (field.type === "tags") {
      const val = result[field.name];
      if (typeof val === "string") {
        result[field.name] = val
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      } else if (!Array.isArray(val)) {
        result[field.name] = [];
      }
    }

    if (field.type === "json") {
      const val = result[field.name];
      if (typeof val === "string") {
        const raw = val.trim();
        if (!raw) {
          result[field.name] = null;
        } else {
          try {
            result[field.name] = JSON.parse(raw);
          } catch {
            result[field.name] = null;
          }
        }
      } else if (val === undefined) {
        result[field.name] = null;
      }
    }

    if (field.type === "checkbox") {
      result[field.name] = result[field.name] === true;
    }
  }

  return result;
}

function getInitialValuesFromFields(fields: FormField[]): Record<string, any> {
  const result: Record<string, any> = {};
  const flat = flattenFields(fields);
  for (const f of flat) {
    if (f.defaultValue !== undefined) {
      result[f.name] = f.defaultValue;
    }
  }
  return result;
}

function useRenderFormCustom(
  fields: FormField[],
  initialValues: Record<string, any> = {},
  onChangeValue?: (allValues: Record<string, any>) => void,
) {
  const [values, setValues] = useState<Record<string, any>>(() => {
    const defaultFromFields = getInitialValuesFromFields(fields);
    if (initialValues && Object.keys(initialValues).length > 0) {
      return { ...defaultFromFields, ...initialValues };
    }
    return defaultFromFields;
  });
  const [errorField, setErrorField] = useState<string | null>(null);
  const fieldRefs = useRef<Record<string, HTMLElement>>({});
  const { showToast } = useToast();

  const prevInitialRef = useRef<Record<string, any> | undefined>(undefined);
  const prevDefaultsRef = useRef<Record<string, any> | undefined>(undefined);

  useEffect(() => {
    const defaultFromFields = getInitialValuesFromFields(fields);
    const initialChanged = !isDeepEqual(prevInitialRef.current, initialValues);
    const defaultsChanged = !isDeepEqual(prevDefaultsRef.current, defaultFromFields);

    if (!initialChanged && !defaultsChanged) return;

    prevInitialRef.current = initialValues;
    prevDefaultsRef.current = defaultFromFields;

    if (initialValues && Object.keys(initialValues).length > 0) {
      setValues((prev) => ({ ...defaultFromFields, ...prev, ...initialValues }));
    } else {
      setValues(defaultFromFields);
    }
  }, [initialValues, fields]);

  useEffect(() => {
    if (errorField && fieldRefs.current[errorField]) {
      const element = fieldRefs.current[errorField];
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => {
        if (typeof (element as HTMLElement).focus === "function") {
          (element as HTMLElement).focus();
        }
        const input = element.querySelector("input, textarea, select") as HTMLElement | null;
        input?.focus();
      }, 300);
      setErrorField(null);
    }
  }, [errorField]);

  const setValuesExternal = useCallback(
    (newValues: Record<string, any>) => setValues((prev) => ({ ...prev, ...newValues })),
    [],
  );

  const getValues = useCallback(() => {
    const defaultFromFields = getInitialValuesFromFields(fields);
    return normalizeValues({ ...defaultFromFields, ...values }, fields);
  }, [values, fields]);

  const handleChange = useCallback(
    (key: string, value: any) => {
      setValues((prev) => {
        const newValues = { ...prev, [key]: value };
        if (onChangeValue) {
          onChangeValue(newValues);
        }
        return newValues;
      });

      const currentField = flattenFields(fields).find((f) => f.name === key);
      currentField?.onChange?.(value, {
        setFieldsValue: setValuesExternal,
        getFieldsValue: getValues,
      });
    },
    [fields, onChangeValue, setValuesExternal, getValues],
  );

  const handleSetRef = useCallback((name: string, el: HTMLElement | null) => {
    if (el) fieldRefs.current[name] = el;
  }, []);

  const resetFields = useCallback(() => {
    const defaultFromFields = getInitialValuesFromFields(fields);
    setValues(
      initialValues && Object.keys(initialValues).length > 0
        ? { ...defaultFromFields, ...initialValues }
        : defaultFromFields,
    );
  }, [initialValues, fields]);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      );
  };

  const validateFields = useCallback(async () => {
    const allFields = flattenFields(fields);
    const defaultFromFields = getInitialValuesFromFields(fields);
    const mergedValues = { ...defaultFromFields, ...values };

    for (const field of allFields) {
      const val = mergedValues[field.name];

      if (field.type === "dateRangePicker" || field.type === "timeRangePicker") {
        const range = Array.isArray(val) ? val : [];
        const hasEmpty =
          range.length < 2 ||
          range.some((item) => item === undefined || item === "" || item === null);
        if (field.required && hasEmpty) {
          showToast({
            type: "error",
            title: "Lỗi",
            message: `${field.label} này là bắt buộc`,
          });
          setErrorField(field.name);
          return false;
        }
        continue;
      }

      if (
        field.required &&
        (val === undefined ||
          val === "" ||
          val === null ||
          (Array.isArray(val) && val.length === 0))
      ) {
        showToast({
          type: "error",
          title: "Lỗi",
          message: `${field.label} này là bắt buộc`,
        });
        setErrorField(field.name);
        return false;
      }

      if (field.type === "email" && val) {
        if (!validateEmail(val as string)) {
          showToast({
            type: "error",
            title: "Lỗi",
            message: "Email không hợp lệ",
          });
          setErrorField(field.name);
          return false;
        }
      }

      if (field.type === "phoneNumber" && val) {
        if (typeof val === "string" && val.length < 8) {
          showToast({
            type: "error",
            title: "Lỗi",
            message: "Số điện thoại không hợp lệ",
          });
          setErrorField(field.name);
          return false;
        }
      }

      if (field.type === "json" && val && typeof val === "string") {
        try {
          JSON.parse(val);
        } catch {
          showToast({
            type: "error",
            title: "Lỗi",
            message: `${field.label} không đúng định dạng JSON`,
          });
          setErrorField(field.name);
          return false;
        }
      }
    }
    return true;
  }, [fields, values, showToast]);

  const renderField = useCallback(
    (field: FormField) => {
      const fieldValue =
        values[field.name] !== undefined ? values[field.name] : field.defaultValue;
      return (
        <FieldItem
          key={field.name}
          field={field}
          value={fieldValue}
          onChange={handleChange}
          setRef={handleSetRef}
          getValues={getValues}
          allValues={values}
        />
      );
    },
    [values, handleChange, handleSetRef, getValues],
  );

  return {
    renderField,
    getValues,
    setValues: setValuesExternal,
    resetFields,
    validateFields,
  };
}

export { useRenderFormCustom };
