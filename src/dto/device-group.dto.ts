import type { BaseDto } from "./common";

export interface DeviceGroupDto extends BaseDto {
  branchId: string;
  code: string;
  name: string;
  description?: string;
  branch?: any;
  devices?: any[];
}

export interface CreateDeviceGroupDto {
  branchId: string;
  code: string;
  name: string;
  description?: string;
}

export interface UpdateDeviceGroupDto extends Partial<CreateDeviceGroupDto> {
  id: string;
}

export interface ToggleDeviceGroupStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterDeviceGroupDto {
  branchId?: string;
  name?: string;
  isDeleted?: boolean;
}

export interface DeviceGroupSelectDto {
  id: string;
  name: string;
}
