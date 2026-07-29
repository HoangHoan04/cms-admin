import { ROUTES } from "@/common/constants/routes";
import type { LoginReq, UserSessionDto } from "@/dto/auth.dto";
import type { PermissionItem } from "@/dto/permission.dto";
import { authService } from "@/services";
import { tokenCache } from "@/utils";
import { create } from "zustand";

interface AuthState {
  user: UserSessionDto | null;
  lstPermission: PermissionItem[];
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (credentials: LoginReq) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserInfo: () => Promise<void>;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  lstPermission: [],
  isLoading: true,
  isAuthenticated: false,

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const response = await authService.login(credentials);
      tokenCache.setAuthData(response.accessToken, response.refreshToken, response.user);
      set({
        user: response.user,
        lstPermission: response.lstPermission || [],
        isAuthenticated: true,
      });
      tokenCache.setPermissionData(response.lstPermission || []);
      window.location.href = ROUTES.MAIN.HOME.path;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      //! ignore
    } finally {
      tokenCache.clear();
      set({ user: null, lstPermission: [], isAuthenticated: false });
      window.location.href = ROUTES.AUTH.LOGIN.path;
    }
  },

  refreshUserInfo: async () => {
    try {
      const response = await authService.getUserInfo();
      set({
        user: response.data,
        lstPermission: response.lstPermission || [],
        isAuthenticated: true,
      });
      tokenCache.setUser(response.data);
      tokenCache.setPermissionData(response.lstPermission || []);
    } catch {
      const token = tokenCache.getAccessToken();
      const refreshToken = tokenCache.getRefreshToken();
      if (!token || !refreshToken) {
        get().logout();
      }
    }
  },

  initAuth: async () => {
    const token = tokenCache.getAccessToken();

    if (token) {
      try {
        const response = await authService.getUserInfo();
        set({
          user: response.data,
          lstPermission: response.lstPermission || [],
          isAuthenticated: true,
        });
        tokenCache.setUser(response.data);
        tokenCache.setPermissionData(response.lstPermission || []);
      } catch {
        if (!tokenCache.getRefreshToken()) {
          tokenCache.clear();
          set({ user: null, lstPermission: [], isAuthenticated: false });
          window.location.href = ROUTES.AUTH.LOGIN.path;
        }
      }
    } else {
      set({ isAuthenticated: false });
      if (window.location.pathname !== ROUTES.AUTH.LOGIN.path) {
        window.location.href = ROUTES.AUTH.LOGIN.path;
      }
    }
    set({ isLoading: false });
  },
}));

export const useUser = () => useAuthStore((s) => s.user);
export const useUserPermissions = () => useAuthStore((s) => s.lstPermission);
export const useIsAuthenticated = () => useAuthStore((s) => s.isAuthenticated);
export const useIsAuthLoading = () => useAuthStore((s) => s.isLoading);
