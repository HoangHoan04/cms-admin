import { default as bgImg } from "@/assets/images/bg.jpg";
import homeLayer1 from "@/assets/images/home-layer-1_v2.webp";
import homeLayer2 from "@/assets/images/home-layer-2_v2.webp";
import homeLayer3 from "@/assets/images/home-layer-3_v2.webp";
import homeLayer4 from "@/assets/images/home-layer-4_v2.webp";
import homeLayer5 from "@/assets/images/home-layer-5_v2.webp";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { Building2, Eye, EyeOff, Loader2, Mail, Phone, Shield } from "lucide-react";
import { useState } from "react";

const supportContacts = [
  {
    name: "Nguyễn Thị Minh",
    position: "Trưởng phòng Nhân sự",
    department: "Phòng Nhân sự",
    email: "nt.minh@contentdigital.vn",
    phone: "0903 456 789",
  },
  {
    name: "Trần Văn Hùng",
    position: "Quản trị viên hệ thống",
    department: "Phòng IT",
    email: "tv.hung@contentdigital.vn",
    phone: "0912 345 678",
  },
  {
    name: "Lê Thị Hoa",
    position: "Chuyên viên hỗ trợ",
    department: "Phòng Hỗ trợ khách hàng",
    email: "lt.hoa@contentdigital.vn",
    phone: "0933 123 456",
  },
];

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);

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
    <div className="relative min-h-screen w-screen overflow-hidden flex font-['DM_Sans']">
      <style>{`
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
        @keyframes marquee-rtl {
        0% { transform: translate3d(0%, 0, 0); }
        100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee-rtl {
          animation: marquee-rtl 25s linear infinite;
        }
      `}</style>

      <div className="relative hidden lg:flex lg:w-2/3 flex-col items-center justify-center bg-slate-950 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-slate-950 via-blue-950/30 to-slate-950 z-0" />
        <div className="relative z-10 w-full max-w-5xl flex flex-col items-center gap-8">
          <div className="relative w-full max-w-3xl mx-auto">
            <div className="relative w-full aspect-video rounded-2xl bg-linear-to-b from-zinc-800 to-zinc-950 p-3 shadow-2xl shadow-blue-500/20 border border-white/10">
              <div className="absolute inset-0 rounded-2xl border border-white/5 pointer-events-none" />
              <div className="absolute inset-3 rounded-xl border border-white/10 pointer-events-none" />
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-black">
                <img
                  src={bgImg}
                  alt="Background"
                  className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
                />

                <div className="absolute inset-0 flex items-center justify-center p-4 z-10">
                  <div className="relative w-full h-full max-w-4xl max-h-full">
                    <img
                      src={homeLayer1}
                      alt="Layer 1"
                      style={{ animation: "float-layer-1 6s ease-in-out infinite" }}
                      className="absolute inset-0 w-full h-full object-contain z-10 pointer-events-none"
                    />
                    <img
                      src={homeLayer2}
                      alt="Layer 2"
                      style={{ animation: "float-layer-2 7s ease-in-out infinite" }}
                      className="absolute inset-0 w-full h-full object-contain z-20 pointer-events-none"
                    />
                    <img
                      src={homeLayer3}
                      alt="Layer 3"
                      style={{ animation: "float-layer-3 8s ease-in-out infinite" }}
                      className="absolute inset-0 w-full h-full object-contain z-30 pointer-events-none"
                    />
                    <img
                      src={homeLayer4}
                      alt="Layer 4"
                      style={{ animation: "float-layer-4 9s ease-in-out infinite" }}
                      className="absolute inset-0 w-full h-full object-contain z-40 pointer-events-none"
                    />
                    <img
                      src={homeLayer5}
                      alt="Layer 5"
                      style={{ animation: "float-layer-5 10s ease-in-out infinite" }}
                      className="absolute inset-0 w-full h-full object-contain z-50 pointer-events-none"
                    />
                    <div className="absolute top-4 left-0 right-0 z-60 overflow-hidden pointer-events-none">
                      <div className="lex whitespace-nowrap animate-marquee-rtl text-white/40 text-xs font-bold tracking-[0.2em] uppercase font-['DM_Sans']">
                        <span className="mx-8">
                          Hệ thống quản trị nội dung số - Content Digital CMS
                        </span>
                        <span className="mx-8">
                          Hệ thống quản trị nội dung số - Content Digital CMS
                        </span>
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-0 right-0 z-60 overflow-hidden pointer-events-none">
                      <div className="lex whitespace-nowrap animate-marquee-rtl text-white/40 text-xs font-bold tracking-[0.2em] uppercase font-['DM_Sans']">
                        <span className="mx-8">
                          Quản lý thông minh - Vận hành hiệu quả - Bảo mật tuyệt đối
                        </span>
                        <span className="mx-8">
                          Quản lý thông minh - Vận hành hiệu quả - Bảo mật tuyệt đối
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-transparent opacity-30 pointer-events-none" />

                <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1.5">
                  <div className="size-2 rounded-full bg-blue-400 shadow-lg shadow-blue-400/50 animate-pulse" />
                  <span className="text-[10px] text-white/50 font-mono tracking-widest">POWER</span>
                </div>
              </div>

              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 text-[10px] font-bold text-white/30 tracking-[0.2em] uppercase">
                Content Digital · CMS
              </div>
            </div>

            <div className="relative w-full max-w-4xl mx-auto -mt-1 flex flex-col items-center select-none pointer-events-none">
              <div className="w-32 h-2 bg-linear-to-b from-zinc-900 to-zinc-800 border-x border-white/5 shadow-inner" />

              <div className="w-full px-16 flex justify-between items-start -mt-0.5">
                <div className="relative w-24 h-10 origin-top-right transform -skew-x-12 bg-linear-to-b from-zinc-700 via-zinc-800 to-zinc-950 rounded-bl-md border-l border-b border-white/10 shadow-lg">
                  <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-white/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 w-4 h-1 bg-black rounded-full blur-[1px] opacity-60" />
                </div>

                <div className="relative w-24 h-10 origin-top-left transform skew-x-12 bg-linear-to-b from-zinc-700 via-zinc-800 to-zinc-950 rounded-br-md border-r border-b border-white/10 shadow-lg">
                  <div className="absolute inset-x-0 top-0 h-px bg-linear-to-l from-white/20 to-transparent" />
                  <div className="absolute bottom-0 right-0 w-4 h-1 bg-black rounded-full blur-[1px] opacity-60" />
                </div>
              </div>

              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-[92%] h-4 bg-black/40 rounded-full blur-md -z-10" />
            </div>

            <div className="relative w-full max-w-4xl mx-auto -top-9 flex flex-col items-center justify-center">
              <div className="w-0.75 h-10 bg-linear-to-b from-zinc-950 to-zinc-800/80 shadow-sm" />

              <div className="relative -mt-0.5 bg-linear-to-br from-zinc-800 via-zinc-900 to-black rounded-md px-4 py-1.5 shadow-xl border border-white/5 flex items-center gap-4 transition-all duration-300 hover:border-white/10 select-none">
                <div className="flex items-center gap-1.5">
                  <div className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)] animate-pulse" />
                  <div className="size-1.5 rounded-full bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.6)]" />
                </div>

                <div className="text-[9px] font-mono text-zinc-400 tracking-wider font-medium uppercase">
                  CMS BOX v2
                </div>

                <div className="flex gap-0.5 border-l border-zinc-800/80 pl-2">
                  <div className="w-1 h-2 bg-zinc-950 rounded-sm" />
                  <div className="w-1 h-2 bg-zinc-950 rounded-sm" />
                  <div className="w-1 h-2 bg-zinc-950 rounded-sm" />
                </div>

                <div className="absolute -bottom-1 inset-x-2 h-2 bg-black/55 rounded-full blur-xs -z-10" />
              </div>
            </div>
          </div>

          <div className="w-full max-w-4xl text-center space-y-3">
            <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full px-5 py-1.5 text-sm font-medium text-indigo-300">
              <Shield className="size-4" />
              <span>CMS v2.0 — Bảo mật nâng cao</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              <span className="bg-linear-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent">
                Content Digital
              </span>
              <span className="text-white"> · Hệ thống quản trị</span>
            </h2>
            <p className="text-base text-slate-300/80 max-w-2xl mx-auto leading-relaxed">
              Quản lý nội dung thông minh, vận hành linh hoạt, kiểm soát dữ liệu toàn diện.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-blue-400/60" />
                <span>Hoạt động 24/7</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-emerald-400/60" />
                <span>Bảo mật SSL</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-emerald-400/60" />
                <span>Hỗ trợ ưu tiên</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full lg:w-1/3 items-center justify-center p-6 sm:p-10 md:p-16 bg-slate-950 border-t lg:border-t-0 lg:border-l border-zinc-800/40 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="w-full max-w-sm mx-auto relative z-10">
          <div className="block lg:hidden mb-8 text-center">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase">
              Content <span className="text-blue-400">Digital</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5">Hệ thống quản trị nội dung màn hình</p>
          </div>

          <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-xl p-6 sm:p-8 shadow-2xl shadow-black/40">
            <div className="hidden lg:block mb-6">
              <h2 className="text-xl font-bold tracking-tight text-zinc-100">Đăng nhập</h2>
              <p className="text-xs text-zinc-400 mt-1">Nhập tài khoản quản trị viên để tiếp tục</p>
            </div>

            <form className="space-y-5" onSubmit={handleLogin}>
              <div className="space-y-1.5 flex flex-col">
                <div className="flex justify-between items-center w-full">
                  <label className="text-[11px] font-semibold tracking-wider text-zinc-400">
                    Tên người dùng
                  </label>
                  {submitted && !form.username && (
                    <span className="text-[11px] font-medium text-red-400 animate-pulse">
                      Bắt buộc
                    </span>
                  )}
                </div>

                <div className="relative w-full mt-1.5">
                  <Input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="Nhập tên đăng nhập"
                    type="text"
                    className={`w-full block bg-zinc-950 border rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none duration-200 ${
                      submitted && !form.username
                        ? "border-red-500/50 ring-1 ring-red-500/20 bg-red-950/5"
                        : "border-zinc-800"
                    }`}
                  />
                </div>
                {submitted && !form.username && (
                  <p className="text-xs text-red-400/90 font-medium mt-1.5 pl-0.5">
                    Vui lòng nhập tên người dùng.
                  </p>
                )}
              </div>

              <div className="space-y-1.5 flex flex-col">
                <div className="flex justify-between items-center w-full">
                  <label className="text-[11px] font-semibold tracking-wider text-zinc-400">
                    Mật khẩu
                  </label>
                  {submitted && !form.password && (
                    <span className="text-[11px] font-medium text-red-400 animate-pulse">
                      Bắt buộc
                    </span>
                  )}
                </div>

                <div className="relative w-full mt-1.5">
                  <Input
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className={`w-full block bg-zinc-950 border rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none pr-10 duration-200 ${
                      submitted && !form.password
                        ? "border-red-500/50 ring-1 ring-red-500/20 bg-red-950/5"
                        : "border-zinc-800"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded-md hover:bg-zinc-900"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {submitted && !form.password && (
                  <p className="text-xs text-red-400/90 font-medium mt-1.5 pl-0.5">
                    Vui lòng nhập mật khẩu.
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-800 text-white text-sm font-semibold py-2.5 rounded-lg transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin text-blue-200" />
                    <span className="text-blue-100">Đang xác thực...</span>
                  </>
                ) : (
                  <span>Đăng nhập hệ thống</span>
                )}
              </Button>
            </form>
          </div>

          <div className="mt-8 text-center space-y-1 select-none">
            <p className="text-xs text-zinc-600">
              Gặp sự cố đăng nhập?{" "}
              <button
                type="button"
                onClick={() => setSupportDialogOpen(true)}
                className="text-zinc-500 hover:text-blue-400 underline decoration-zinc-700 transition-colors"
              >
                Liên hệ hỗ trợ kỹ thuật
              </button>
            </p>
            <p className="text-xs text-zinc-700 tracking-wide">© 2026 Content Digital CMS</p>
          </div>
        </div>
      </div>

      <div className="lg:hidden fixed inset-0 flex items-center justify-center bg-linear-to-br from-slate-950 via-blue-950/30 to-slate-950 p-6">
        <div className="w-full max-w-sm bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white">Content Digital</h1>
            <p className="text-sm text-slate-400">Đăng nhập hệ thống</p>
          </div>
          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-1">
              <label className="text-xs font-semibold tracking-wider text-blue-300 uppercase">
                Tên người dùng
              </label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Nhập tên đăng nhập"
                type="text"
                className={`w-full bg-white/5 border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 ${
                  submitted && !form.username ? "border-red-400" : ""
                }`}
              />
              {submitted && !form.username && (
                <p className="text-xs text-red-400">Vui lòng nhập tên người dùng.</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold tracking-wider text-blue-300 uppercase">
                Mật khẩu
              </label>
              <div className="relative">
                <Input
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  className={`w-full bg-white/5 border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 pr-12 ${
                    submitted && !form.password ? "border-red-400" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {submitted && !form.password && (
                <p className="text-xs text-red-400">Vui lòng nhập mật khẩu.</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-linear-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold py-2.5 rounded-lg"
            >
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : "Đăng nhập"}
            </Button>
          </form>
        </div>
      </div>

      <Dialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen}>
        <DialogContent className="min-w-3xl bg-zinc-900 border-zinc-700 text-white shadow-2xl shadow-blue-500/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-blue-400 flex items-center gap-2">
              <span className="size-2 rounded-full bg-blue-400 animate-pulse" />
              Liên hệ hỗ trợ kỹ thuật
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Vui lòng liên hệ với các bộ phận sau để được hỗ trợ tạo tài khoản hoặc giải đáp thắc
              mắc.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-2 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
            {supportContacts.map((contact, index) => (
              <div
                key={index}
                className="group flex items-center gap-4 p-4 rounded-xl border border-blue-500/10 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/20 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200"
              >
                <Avatar className="size-12 border border-blue-400/20 shrink-0">
                  <AvatarFallback className="bg-blue-500/20 text-blue-300 text-sm font-semibold">
                    {contact.name
                      .split(" ")
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-x-4 gap-y-2 items-center">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white text-base leading-none truncate">
                        {contact.name}
                      </span>
                      <span className="text-xs font-medium text-blue-300 bg-blue-500/20 px-2.5 py-0.5 rounded-full border border-blue-400/10 whitespace-nowrap">
                        {contact.position}
                      </span>
                    </div>
                    <div className="text-sm text-zinc-400 flex items-center gap-1.5">
                      <Building2 className="size-3.5 opacity-60 shrink-0" />
                      <span className="truncate">{contact.department}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-[16px_1fr] gap-x-2 gap-y-1.5 text-sm sm:min-w-55">
                    <Mail className="size-3.5 opacity-60 self-center text-blue-400" />
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-blue-400 hover:text-blue-300 hover:underline transition-colors truncate"
                    >
                      {contact.email}
                    </a>

                    <Phone className="size-3.5 opacity-60 self-center text-zinc-400" />
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-zinc-300 hover:text-blue-400 transition-colors truncate"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button
                variant="destructive"
                className="border-zinc-600 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                Đóng
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
