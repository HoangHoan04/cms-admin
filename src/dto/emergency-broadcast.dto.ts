import type { PlaylistTargetType } from "@/common/enums";
import type { BranchDto } from "./branch.dto";
import type { BaseDto } from "./common";
import type { DeviceGroupDto } from "./device-group.dto";
import type { DeviceDto } from "./device.dto";
import type { MediaDto } from "./media.dto";

export interface EmergencyBroadcastDto extends BaseDto {
  companyId: string;
  mediaId: string;
  targetType: PlaylistTargetType;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
  message?: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
  media?: MediaDto;
  device?: DeviceDto;
  branch?: BranchDto;
  deviceGroup?: DeviceGroupDto;
}

export interface CreateEmergencyBroadcastDto {
  mediaId: string;
  targetType: PlaylistTargetType;
  targetRefId?: string;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
  message?: string;
  startsAt: string | Date | undefined;
  expiresAt: string | Date | undefined;
  isActive?: boolean;
}

export interface UpdateEmergencyBroadcastDto extends Partial<CreateEmergencyBroadcastDto> {
  id: string;
}

export interface FilterEmergencyBroadcastDto {
  search?: string;
  targetType?: PlaylistTargetType;
  effectiveDate?: [string, string] | null;
  isActive?: boolean | null;
  isDeleted?: boolean;
}

export interface ToggleEmergencyBroadcastStatusDto {
  id: string;
  isActive: boolean;
  isDeleted?: boolean;
}
