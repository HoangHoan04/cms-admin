import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { authService } from "@/services";
import { useUser } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { type FormEvent, useState } from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MIN_LENGTH = 6;

export default function ChangePasswordDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Đổi mật khẩu</DialogTitle>
        </DialogHeader>
        <ChangePasswordForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const user = useUser();
  const { showToast } = useToast();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  const errors = {
    current: !form.current ? "Nhập mật khẩu hiện tại" : serverError,
    next: form.next.length < MIN_LENGTH ? `Mật khẩu cần ít nhất ${MIN_LENGTH} ký tự` : "",
    confirm: form.confirm !== form.next ? "Hai mật khẩu chưa khớp" : "",
  };
  const showConfirmError = submitted || form.confirm.length >= form.next.length;

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setServerError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!form.current || errors.next || errors.confirm) return;
    setSaving(true);
    try {
      await authService.changePassword({
        userId: user?.id,
        oldPassword: form.current,
        newPassword: form.next,
      });
      showToast({ type: "success", message: "Đã đổi mật khẩu" });
      onDone();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Chưa đổi được mật khẩu, hãy thử lại");
    } finally {
      setSaving(false);
    }
  };

  const field = (
    key: keyof typeof form,
    label: string,
    autoComplete: string,
    error: string,
    hint?: string,
  ) => (
    <Field label={label} htmlFor={`pw-${key}`} required error={error} hint={hint}>
      <Input
        id={`pw-${key}`}
        type="password"
        autoComplete={autoComplete}
        value={form[key]}
        onChange={set(key)}
        aria-invalid={!!error}
      />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {field(
        "current",
        "Mật khẩu hiện tại",
        "current-password",
        submitted || serverError ? errors.current : "",
      )}
      {field(
        "next",
        "Mật khẩu mới",
        "new-password",
        submitted ? errors.next : "",
        `Ít nhất ${MIN_LENGTH} ký tự`,
      )}
      {field(
        "confirm",
        "Nhập lại mật khẩu mới",
        "new-password",
        form.confirm && showConfirmError ? errors.confirm : "",
      )}
      <DialogFooter className="mt-1">
        <Button type="button" variant="outline" onClick={onDone}>
          Huỷ
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Đang lưu…" : "Đổi mật khẩu"}
        </Button>
      </DialogFooter>
    </form>
  );
}
