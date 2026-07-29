import type { OrientationType } from "@/common/enums";
import type { BaseDto, PaginationDto } from "./common";

export interface ZoneDto {
  id: string;
  label?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutDto extends BaseDto {
  name: string;
  orientation: OrientationType;
  width: number;
  height: number;
  zonesJson: ZoneDto[];
  companyId?: string;
}

export interface CreateLayoutDto {
  name: string;
  orientation: OrientationType;
  width: number;
  height: number;
  zonesJson: ZoneDto[];
}

export interface UpdateLayoutDto extends Partial<CreateLayoutDto> {
  id: string;
}

export interface FilterLayoutDto {
  name?: string;
  orientation?: string;
  isDeleted?: boolean;
}

export type PaginationLayoutDto = PaginationDto<FilterLayoutDto>;

export interface ToggleLayoutStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface LayoutSelectDto {
  id: string;
  name: string;
  orientation: OrientationType;
  width: number;
  height: number;
  zonesJson: ZoneDto[];
}
