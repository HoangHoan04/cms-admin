import cafe from "@/assets/images/demo/cafe.svg";
import member from "@/assets/images/demo/member.svg";
import menu from "@/assets/images/demo/menu.svg";
import night from "@/assets/images/demo/night.svg";
import sale from "@/assets/images/demo/sale.svg";
import tet from "@/assets/images/demo/tet.svg";
import { ROUTES } from "@/common/constants";
import { Field } from "@/components/common/Field";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useIsDark } from "@/hooks/useIsDark";
import { useAuthStore } from "@/store/authStore";
import { tokenCache } from "@/utils";
import { CircleAlert } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const isDark = useIsDark();
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    document.title = "Đăng nhập · Ledio";
  }, [isDark]);

  if (tokenCache.isAuthenticated() && !loading) {
    return <Navigate to={ROUTES.MAIN.HOME.path} replace />;
  }

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!form.username.trim() || !form.password) return;
    setLoading(true);
    setError("");
    try {
      await login({ username: form.username.trim(), password: form.password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa đăng nhập được, hãy thử lại");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh bg-background">
      <main className="flex flex-1 flex-col p-6 sm:p-9 lg:max-w-[47%]">
        <Logo />
        <form
          noValidate
          onSubmit={handleSubmit}
          className="m-auto flex w-full max-w-[340px] flex-col gap-4 py-10"
        >
          <div className="mb-1">
            <h1 className="text-xl font-semibold">Đăng nhập</h1>
            <p className="text-muted-foreground">Dùng tài khoản quản trị được cấp để tiếp tục.</p>
          </div>

          {error && (
            <div role="alert" className="flex gap-2.5 rounded-md bg-bad-soft px-3 py-2.5 text-bad">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}

          <Field
            label="Tên đăng nhập"
            htmlFor="username"
            required
            error={submitted && !form.username.trim() ? "Nhập tên đăng nhập" : ""}
          >
            <Input
              id="username"
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              placeholder="Nhập tên đăng nhập"
              value={form.username}
              onChange={set("username")}
            />
          </Field>

          <Field
            label="Mật khẩu"
            htmlFor="password"
            required
            error={submitted && !form.password ? "Nhập mật khẩu" : ""}
          >
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                className="pr-14"
                value={form.password}
                onChange={set("password")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-ink-2 hover:text-foreground"
              >
                {showPassword ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </Field>

          <Button type="submit" disabled={loading} className="h-10">
            {loading && <Spinner />}
            {loading ? "Đang đăng nhập…" : "Đăng nhập"}
          </Button>
          <p className="text-muted-foreground">
            Không vào được? Liên hệ quản trị viên của công ty bạn để được cấp lại mật khẩu.
          </p>
        </form>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Ledio</p>
      </main>

      <div
        aria-hidden
        className="m-6 ml-0 hidden flex-1 place-items-center rounded-xl bg-app p-12 lg:grid"
      >
        <div className="flex w-full max-w-3xl flex-col gap-3">
          <div className="grid aspect-video grid-cols-[24%_1fr] grid-rows-[78%_1fr] overflow-hidden rounded-lg bg-[#14181f]">
            <img src={member} alt="" className="size-full object-cover" />
            <img src={tet} alt="" className="size-full object-cover" />
            <p className="col-span-2 flex items-center px-5 font-display text-xl font-semibold text-white">
              Đặt tiệc tất niên trước 15/01
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 [&_img]:h-full [&_img]:min-w-0 [&_img]:object-cover [&>*]:aspect-video [&>*]:overflow-hidden [&>*]:rounded-lg">
            <div className="flex">
              <img src={menu} alt="" className="w-[70%]" />
              <img src={sale} alt="" className="w-[30%]" />
            </div>
            <img src={cafe} alt="" />
            <img src={night} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
