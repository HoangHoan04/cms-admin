import { DateInput } from "@/components/common/DateInput";
import { Field } from "@/components/common/Field";
import type { Option } from "@/components/common/OptionList";
import { SelectBox } from "@/components/common/SelectBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TimePicker } from "@/components/ui/time-picker";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { type FormEvent, type ReactNode, useId, useRef, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FormValues = Record<string, any>;

export interface FormField {
  name: string;
  label: string;
  type:
    | "input"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "select"
    | "multiselect"
    | "date"
    | "dateTime"
    | "timeRange"
    | "switch"
    | "custom";
  required?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  /** Chiếm nửa hàng thay vì cả hàng */
  half?: boolean;
  options?: Option[];
  loading?: boolean;
  disabled?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  mono?: boolean;
  clearable?: boolean;
  disabledDate?: (date: Date) => boolean;
  /** Trả về thông báo lỗi, hoặc không trả gì nếu hợp lệ */
  validate?: (value: unknown, values: FormValues) => string | undefined;
  /** Đổi thêm các trường khác khi trường này đổi */
  onChange?: (value: unknown, values: FormValues) => FormValues | void;
  render?: (props: {
    value: unknown;
    values: FormValues;
    onChange: (value: unknown) => void;
  }) => ReactNode;
}

export interface FormSection {
  title: string;
  description?: ReactNode;
  fields: FormField[];
}

interface FormCustomProps {
  /** Hàm được gọi lại mỗi khi giá trị đổi, dùng khi trường này phụ thuộc trường kia */
  fields?: FormField[] | ((values: FormValues) => FormField[]);
  /** Biểu mẫu cả trang: tên nhóm bên trái, các trường bên phải */
  sections?: FormSection[] | ((values: FormValues) => FormSection[]);
  initialValues?: FormValues;
  saving?: boolean;
  submitText?: string;
  /** Nút gửi màu đỏ, dùng cho thao tác ảnh hưởng ngay tới màn hình */
  destructive?: boolean;
  /** Cột bên phải, ví dụ phần xem trước */
  aside?: (values: FormValues) => ReactNode;
  onSubmit: (values: FormValues) => unknown;
  onCancel?: () => void;
  /** Nút phụ, ví dụ "Lưu và thêm tiếp". Biểu mẫu được xoá trắng sau khi lưu xong. */
  submitAndReset?: { label: string; onSubmit: (values: FormValues) => unknown };
  /** Nội dung thêm bên trái của chân biểu mẫu */
  footerStart?: ReactNode;
  /** Phần thêm dưới các trường. Dùng hàm khi nội dung phụ thuộc giá trị đang nhập. */
  children?: ReactNode | ((values: FormValues) => ReactNode);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isBlank = (v: unknown) =>
  v === undefined ||
  v === null ||
  (typeof v === "string" && !v.trim()) ||
  (Array.isArray(v) && (!v.length || v.some((i) => i === "" || i === null || i === undefined)));

const errorOf = (field: FormField, values: FormValues): string | undefined => {
  const value = values[field.name];
  if (isBlank(value)) {
    if (!field.required) return undefined;
    const verb = ["input", "email", "password", "number", "textarea"].includes(field.type)
      ? "Nhập"
      : "Chọn";
    return `${verb} ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}`;
  }
  if (field.type === "email" && !EMAIL.test(String(value))) return "Email chưa đúng định dạng";
  if (field.type === "number") {
    if (field.min !== undefined && Number(value) < field.min) return `Nhỏ nhất là ${field.min}`;
    if (field.max !== undefined && Number(value) > field.max) return `Lớn nhất là ${field.max}`;
  }
  return field.validate?.(value, values);
};

/**
 * Biểu mẫu dùng chung. `initialValues` chỉ được đọc khi mở, nên hãy chờ tải xong dữ liệu
 * rồi mới hiện biểu mẫu sửa.
 */
export function FormCustom({
  fields,
  sections,
  initialValues,
  saving,
  submitText = "Lưu",
  destructive,
  aside,
  onSubmit,
  onCancel,
  submitAndReset,
  footerStart,
  children,
}: FormCustomProps) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<FormValues>(() => ({ ...initialValues }));
  const [showErrors, setShowErrors] = useState(false);

  const extra = typeof children === "function" ? children(values) : children;
  const sectionList: FormSection[] | undefined =
    typeof sections === "function" ? sections(values) : sections;
  const fieldList: FormField[] =
    (typeof fields === "function" ? fields(values) : fields) ??
    sectionList?.flatMap((s) => s.fields) ??
    [];

  const change = (field: FormField, value: unknown) =>
    setValues((prev) => {
      const next = { ...prev, [field.name]: value };
      return { ...next, ...(field.onChange?.(value, next) ?? {}) };
    });

  const run = async (submit: (values: FormValues) => unknown, reset: boolean) => {
    const invalid = fieldList.find((f) => errorOf(f, values));
    if (invalid) {
      setShowErrors(true);
      formRef.current
        ?.querySelector<HTMLElement>(`[id="${formId}-${invalid.name}"]`)
        ?.focus({ preventScroll: false });
      return;
    }
    try {
      await submit(values);
      if (reset) {
        setValues({ ...initialValues });
        setShowErrors(false);
      }
    } catch {
      // Hook gọi API đã báo lỗi, giữ nguyên những gì đã nhập
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void run(onSubmit, false);
  };

  const renderFields = (list: FormField[]) => (
    <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2">
      {list.map((field) => (
        <Field
          key={field.name}
          htmlFor={`${formId}-${field.name}`}
          label={field.label}
          required={field.required}
          hint={field.hint}
          error={showErrors ? errorOf(field, values) : undefined}
          className={field.half ? undefined : "sm:col-span-2"}
        >
          <Control
            id={`${formId}-${field.name}`}
            field={field}
            values={values}
            invalid={showErrors && !!errorOf(field, values)}
            onChange={(value) => change(field, value)}
          />
        </Field>
      ))}
    </div>
  );

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {sectionList ? (
          <div className="mx-auto max-w-[860px] px-5">
            {sectionList.map((s) => (
              <FormSectionRow key={s.title} title={s.title} description={s.description}>
                {renderFields(s.fields)}
              </FormSectionRow>
            ))}
            {extra}
          </div>
        ) : (
          <div className={cn("grid gap-5 p-5", aside && "md:grid-cols-2")}>
            <div className="flex min-w-0 flex-col gap-4">
              {renderFields(fieldList)}
              {extra}
            </div>
            {aside && <div className="min-w-0">{aside(values)}</div>}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-3">
        {footerStart && <div className="mr-auto">{footerStart}</div>}
        {onCancel && (
          <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
            Huỷ
          </Button>
        )}
        {submitAndReset && (
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => void run(submitAndReset.onSubmit, true)}
          >
            {submitAndReset.label}
          </Button>
        )}
        <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={saving}>
          {saving && <Spinner />}
          {submitText}
        </Button>
      </div>
    </form>
  );
}

/** Một nhóm trong biểu mẫu cả trang */
export function FormSectionRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 gap-x-10 gap-y-4 border-b border-border py-6 last:border-b-0 md:grid-cols-[220px_minmax(0,1fr)]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Control({
  id,
  field,
  values,
  invalid,
  onChange,
}: {
  id: string;
  field: FormField;
  values: FormValues;
  invalid: boolean;
  onChange: (value: unknown) => void;
}) {
  const value = values[field.name];
  const common = { id, disabled: field.disabled, "aria-invalid": invalid };

  switch (field.type) {
    case "input":
    case "email":
    case "password":
      return (
        <Input
          {...common}
          type={field.type === "input" ? "text" : field.type}
          value={value ?? ""}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cn(field.mono && "font-mono")}
        />
      );
    case "number":
      return (
        <Input
          {...common}
          type="number"
          value={value ?? ""}
          min={field.min}
          max={field.max}
          step={field.step}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        />
      );
    case "textarea":
      return (
        <Textarea
          {...common}
          rows={field.rows ?? 3}
          value={value ?? ""}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "select":
      return (
        <SelectBox
          id={id}
          label={field.label}
          options={field.options ?? []}
          value={value}
          loading={field.loading}
          disabled={field.disabled}
          invalid={invalid}
          clearable={field.clearable ?? !field.required}
          placeholder={field.placeholder}
          onChange={onChange}
        />
      );
    case "multiselect":
      return (
        <SelectBox
          multiple
          id={id}
          label={field.label}
          options={field.options ?? []}
          value={value}
          loading={field.loading}
          disabled={field.disabled}
          invalid={invalid}
          placeholder={field.placeholder}
          onChange={onChange}
        />
      );
    case "date":
      return (
        <DateInput
          id={id}
          value={value}
          disabled={field.disabled}
          invalid={invalid}
          disabledDate={field.disabledDate}
          onChange={(d) => onChange(d?.toISOString())}
        />
      );
    case "dateTime": {
      const time = value ? dayjs(value).format("HH:mm") : "";
      const merge = (date: string, hhmm: string) =>
        onChange(dayjs(`${date}T${hhmm}`).toISOString());
      return (
        <div className="flex gap-2">
          <DateInput
            id={id}
            value={value}
            disabled={field.disabled}
            invalid={invalid}
            disabledDate={field.disabledDate}
            onChange={(d) =>
              d ? merge(dayjs(d).format("YYYY-MM-DD"), time || "00:00") : onChange(undefined)
            }
          />
          <TimePicker
            className="w-28 flex-none"
            value={time}
            disabled={field.disabled}
            onChange={(t) => merge(dayjs(value || undefined).format("YYYY-MM-DD"), t)}
          />
        </div>
      );
    }
    case "timeRange": {
      const [from = "", to = ""] = (value as [string?, string?] | undefined) ?? [];
      return (
        <div className="flex items-center gap-2">
          <TimePicker value={from} label="Bắt đầu" onChange={(v) => onChange([v, to])} />
          <span className="text-muted-foreground">đến</span>
          <TimePicker value={to} label="Kết thúc" onChange={(v) => onChange([from, v])} />
        </div>
      );
    }
    case "switch":
      return (
        <div className="flex h-9 items-center">
          <Switch id={id} checked={!!value} disabled={field.disabled} onCheckedChange={onChange} />
        </div>
      );
    case "custom":
      return field.render?.({ value, values, onChange }) ?? null;
  }
}
