import { ROUTES } from "@/common/constants";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore, useUser } from "@/store/authStore";
import { KeyRound, LogOut, Palette } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ChangePasswordDialog from "./ChangePasswordDialog";

export default function UserMenu() {
  const user = useUser();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [changingPassword, setChangingPassword] = useState(false);
  const name = user?.fullName || user?.username || "Tài khoản";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label={`Tài khoản ${name}`} className="mt-1 rounded-full">
            <PersonAvatar name={name} className="size-[30px] text-xs" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-60">
          <div className="px-2 pt-1.5 pb-2">
            <p className="truncate font-semibold">{name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email || user?.username}
            </p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => navigate(ROUTES.MAIN.SYSTEM_SETTINGS.children.APPEARANCE.path)}
          >
            <Palette /> Tuỳ chỉnh giao diện
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setChangingPassword(true)}>
            <KeyRound /> Đổi mật khẩu
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
            <LogOut /> Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangePasswordDialog open={changingPassword} onOpenChange={setChangingPassword} />
    </>
  );
}
