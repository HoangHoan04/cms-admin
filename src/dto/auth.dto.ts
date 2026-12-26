import type { PermissionItem } from "./permission.dto";

export interface LoginReq {
  username: string;
  password: string;
}

export interface RefreshTokenReq {
  refreshToken: string;
}

export interface UserSessionDto {
  id: string;
  username: string;
  email: string;
  phone?: string;
  fullName?: string;
  isAdmin?: boolean;
  role: string;
  isActive?: boolean;
  companyId?: string | null;
  company?: { id: string; name: string } | null;
  branchId?: string | null;
  customer?: Record<string, unknown>;
}

export interface UserLogInResponseDto {
  user: UserSessionDto;
  accessToken: string;
  refreshToken: string;
  tokenId?: string;
  lstPermission?: PermissionItem[];
  message?: string;
}

export interface RefreshTokenResponseDto {
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export interface UserInfoResponseDto {
  data: UserSessionDto;
  lstPermission?: PermissionItem[];
  message?: string;
}
