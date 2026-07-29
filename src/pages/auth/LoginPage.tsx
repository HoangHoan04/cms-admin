import bgImg from "@/assets/images/bg.jpg";
import homeLayer1 from "@/assets/images/home-layer-1_v2.webp";
import homeLayer2 from "@/assets/images/home-layer-2_v2.webp";
import homeLayer3 from "@/assets/images/home-layer-3_v2.webp";
import homeLayer4 from "@/assets/images/home-layer-4_v2.webp";
import homeLayer5 from "@/assets/images/home-layer-5_v2.webp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((s) => s.login);
  const { showToast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (!form.username || !form.password) {
      showToast({
        type: "error",
        timeout: 3000,
        message: "Vui lòng điền đầy đủ thông tin đăng nhập.",
        title: "Lỗi đăng nhập",
      });
      return;
    }

    setIsLoading(true);
    try {
      await login({ username: form.username, password: form.password });
    } catch (err: any) {
      showToast({
        type: "error",
        timeout: 3000,
        message: err instanceof Error ? err.message : "Đăng nhập thất bại. Vui lòng kiểm tra lại.",
        title: "Lỗi đăng nhập",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen w-screen overflow-hidden font-['DM_Sans'] flex items-center justify-center md:justify-end`}
    >
      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee {
          display: inline-flex;
          animation: marquee 25s linear infinite;
        }
        @keyframes float-layer-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes float-layer-2 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-8px) translateX(2px); }
        }
        @keyframes float-layer-3 {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.01); }
        }
        @keyframes float-layer-4 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(-2px); }
        }
        @keyframes float-layer-5 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>

      <div className="absolute top-0 left-0 w-full z-80 bg-slate-950/40 backdrop-blur-xs border-b border-white/5 py-2.5 overflow-hidden select-none">
        <div className="flex whitespace-nowrap animate-marquee text-[11px] font-bold tracking-[0.2em] text-white/70 uppercase font-['DM_Sans']">
          <span className="mx-8">
            Hệ thống quản trị nội dung - Quản lý dữ liệu thông minh, chính xác
          </span>
          <span className="mx-8">
            Phiên bản hệ thống 1.0 - Tối ưu hóa trải nghiệm quản trị viên
          </span>
          <span className="mx-8">Bảo mật đăng nhập nâng cao - An toàn dữ liệu tuyệt đối</span>
          <span className="mx-8">
            Hệ thống quản trị nội dung - Quản lý dữ liệu thông minh, chính xác
          </span>
          <span className="mx-8">
            Phiên bản hệ thống 1.0 - Tối ưu hóa trải nghiệm quản trị viên
          </span>
          <span className="mx-8">Bảo mật đăng nhập nâng cao - An toàn dữ liệu tuyệt đối</span>
        </div>
      </div>

      <div className="absolute inset-0 w-full h-full bg-slate-950 overflow-hidden z-0 select-none pointer-events-none">
        <img
          src={bgImg}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />

        <div className="absolute left-0 top-0 bottom-0 w-full hidden md:flex items-center justify-center z-10 p-12">
          <div className="relative w-full max-w-full aspect-4/3">
            <img
              src={homeLayer1}
              alt="Layer 1"
              style={{ animation: "float-layer-1 6s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-10"
            />
            <img
              src={homeLayer2}
              alt="Layer 2"
              style={{ animation: "float-layer-2 7s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-20"
            />
            <img
              src={homeLayer3}
              alt="Layer 3"
              style={{ animation: "float-layer-3 8s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-30"
            />
            <img
              src={homeLayer4}
              alt="Layer 4"
              style={{ animation: "float-layer-4 9s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-40"
            />
            <img
              src={homeLayer5}
              alt="Layer 5"
              style={{ animation: "float-layer-5 10s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-50"
            />
          </div>
        </div>
      </div>

      <div
        className={`relative z-70 flex w-full items-center justify-center p-10 md:w-140 md:p-16 md:mr-16`}
      >
        <div className="mx-auto w-full max-w-105 bg-slate-950/70 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="mb-8">
            <h1 className={`mb-2 text-2xl font-bold text-white`}>Chào mừng trở lại</h1>
            <p className={`text-xs text-slate-300`}>Nhập thông tin quản trị để tiếp tục</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold tracking-widest text-indigo-300 uppercase font-['DM_Sans']">
                Tên người dùng
              </label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Nhập tên người dùng"
                type="text"
                className={`w-full rounded-none! border-t-0! border-r-0! border-b-[1.5px]! border-l-0! bg-transparent! px-0! py-2! shadow-none! h-auto! transition-colors text-white! placeholder:text-slate-500! focus-visible:border-indigo-400! focus-visible:ring-0! ${
                  submitted && !form.username ? "border-red-500!" : "border-slate-400!"
                }`}
              />
              {submitted && !form.username && (
                <small className="mt-1 text-[11px] text-red-400">
                  Vui lòng nhập tên người dùng.
                </small>
              )}
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label className="ml-1 text-xs font-extrabold tracking-[0.15em] text-indigo-300 uppercase font-['DM_Sans']">
                Mật khẩu
              </label>
              <div className="relative w-full">
                <Input
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  type={showPassword ? "text" : "password"}
                  placeholder="Vui lòng nhập mật khẩu"
                  className={`w-full rounded-none! border-t-0! border-r-0! border-b-[1.5px]! border-l-0! bg-transparent! px-0! py-2! shadow-none! h-auto! transition-colors text-white! placeholder:text-slate-500! focus-visible:border-indigo-400! focus-visible:ring-0! ${
                    submitted && !form.password ? "border-red-500!" : "border-slate-400!"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-0 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-white`}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {submitted && !form.password && (
                <small className="mt-1 text-[11px] font-medium text-red-400">
                  Vui lòng nhập mật khẩu.
                </small>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              variant="default"
              className="w-full py-2.5! text-xs! font-extrabold! tracking-[0.15em]! uppercase! font-['DM_Sans']! "
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Đang thực hiện đăng nhập
                </>
              ) : (
                "Đăng nhập hệ thống"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
