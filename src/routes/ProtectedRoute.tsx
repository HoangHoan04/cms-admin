import { ROUTES } from "@/common/constants";
import { useAuthStore } from "@/store/authStore";
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  permission: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ permission }) => {
  const user = useAuthStore((s) => s.user);
  const lstPermission = useAuthStore((s) => s.lstPermission);

  if (user?.isAdmin) {
    return <Outlet />;
  }

  const hasPermission = lstPermission.some((p) => {
    if (!p.checked) return false;
    const permCode = p.code || "";
    return permCode === permission || permCode === `is${permission}`;
  });

  if (!hasPermission) {
    return <Navigate to={ROUTES.MAIN.HOME.path} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
