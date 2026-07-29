import type { OrientationType } from "@/common/enums";
import type { BaseDto } from "./common";

export interface ScreenResolutionDto extends BaseDto {
  value: string;
  label: string;
  width: number;
  height: number;
  orientation: OrientationType;
}

export interface CreateScreenResolutionDto {
  value: string;
  label: string;
  width: number;
  height: number;
  orientation: string;
}

export interface UpdateScreenResolutionDto extends Partial<CreateScreenResolutionDto> {
  id: string;
}

export interface ToggleScreenResolutionStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterScreenResolutionDto {
  value?: string;
  label?: string;
  orientation?: string;
  isDeleted?: boolean;
}

export interface ScreenResolutionSelectDto {
  id: string;
  value: string;
  label: string;
  width: number;
  height: number;
  orientation: string;
}
