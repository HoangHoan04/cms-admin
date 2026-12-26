import type { BaseDto, PaginationDto } from "./common";

export interface DeviceDto extends BaseDto {
  branchId: string;
  groupId?: string;
  name: string;
  deviceCode: string;
  osType?: string;
  appVersion?: string;
  ipAddress?: string;
  screenResolutionId?: string;
  orientation: string;
  status: string;
  lastPingAt?: string | Date;
  activatedAt?: string | Date;
  screenType?: string;
  description?: string;
  defaultInterleave: boolean;
  emailAlertsEnabled: boolean;
  alertEmails?: string[];
  screenConfig?: Record<string, unknown>;
  isSupported: boolean;
  timezone?: string;
  isOutdoor: boolean;
  customId?: string;
  osVersion?: string;
  osSdk?: string;
  manufacturer?: string;
  brand?: string;
  model?: string;
  lastLoginAt?: string | Date;
  screenWidth?: number;
  screenHeight?: number;
  currentLayoutId?: string;
  currentLayoutName?: string;
  lastCommandType?: string;
  lastCommandAt?: string | Date;
  branch?: any;
  deviceGroup?: any;
  screenResolutions?: any;
  latestScreenshot?: RemoteScreenshotDto | null;
}

export interface RemoteScreenshotDto extends BaseDto {
  deviceId: string;
  imageUrl: string;
}

export interface DeviceCommandDto extends BaseDto {
  deviceId: string;
  commandType: string;
  payloadJson?: Record<string, unknown>;
  status: string;
  sentAt?: string | Date;
  ackedAt?: string | Date;
  failedReason?: string;
}

export interface UpdateDeviceDto {
  id: string;
  name?: string;
  description?: string;
  screenType?: string;
  orientation?: string;
  timezone?: string;
  defaultInterleave?: boolean;
  emailAlertsEnabled?: boolean;
  alertEmails?: string[];
  screenConfig?: Record<string, unknown>;
  isSupported?: boolean;
  isOutdoor?: boolean;
  customId?: string;
  groupId?: string | null;
  screenResolutionId?: string;
  branchId?: string;
}

export interface PairDeviceDto {
  code: string;
  branchId: string;
  name: string;
}

export interface SendCommandDto {
  deviceId: string;
  commandType: string;
  payloadJson?: string;
}

export interface FilterDeviceDto {
  name?: string;
  deviceCode?: string;
  branchId?: string;
  status?: string;
  isDeleted?: boolean;
  groupId?: string;
  isSupported?: boolean;
}

export type PaginationDeviceDto = PaginationDto<FilterDeviceDto>;

export interface ToggleDeviceStatusDto {
  id: string;
}

export interface DeviceHeartbeatDto {
  id: string;
  deviceId: string;
  cpuUsage?: number;
  ramUsage?: number;
  storageFreeMb?: number;
  temperature?: number;
  appVersion?: string;
  networkType?: string;
  createdAt: string | Date;
}

export interface DeviceSelectDto {
  id: string;
  name: string;
  deviceCode?: string;
  branchId?: string;
  status?: string;
}
