import type { BaseDto } from "./common";

export interface DepartmentDto extends BaseDto {
  code: string;
  name: string;
  description?: string;
  companyId: string;
  company?: any;
  branchId: string;
  branch?: any;
  parentDepartmentId?: string;
}

export interface CreateDepartmentDto {
  code: string;
  name: string;
  description?: string;
  companyId: string;
  branchId: string;
  parentDepartmentId?: string;
}

export interface UpdateDepartmentDto extends Partial<CreateDepartmentDto> {
  id: string;
}

export interface ToggleDepartmentStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterDepartmentDto {
  code?: string;
  name?: string;
  companyId?: string;
  branchId?: string;
  parentDepartmentId?: string;
  isDeleted?: boolean;
}

export interface DepartmentSelectDto {
  id: string;
  code: string;
  name: string;
}
