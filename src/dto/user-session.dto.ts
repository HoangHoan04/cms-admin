export interface LoginSessionDto {
  id: string;
  userId: string;
  username?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  isAdmin?: boolean;
  companyId?: string;
  companyName?: string;
  ipAddress?: string;
  clientType?: string;
  osVersion?: string;
  browser?: string;
  browserVersion?: string;
  deviceType?: string;
  tokenId?: string;
  note?: string;
  userAgent?: string;
  country?: string;
  countryCode?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isp?: string;
  loginLocation?: string;
  createdAt: string;
  lastActiveAt?: string;
  isBlocked: boolean;
  isCurrentSession: boolean;
  canLockDevice?: boolean;
  deviceKey?: string;
}

export interface FilterSessionDto {
  username?: string;
  userId?: string;
  clientType?: string;
  tokenId?: string;
  isBlocked?: boolean;
  ipAddress?: string;
  city?: string;
  country?: string;
  loginLocation?: string;
}

export interface VerifySessionManagerPasswordReq {
  password: string;
}

export interface VerifySessionManagerPasswordRes {
  accessToken: string;
  message: string;
}

export interface LockDeviceReq {
  tokenId?: string;
  sessionId?: string;
  reason?: string;
}

export interface UnlockDeviceReq {
  tokenId: string;
}
