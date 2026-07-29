import type { BaseDto } from "./common";
import type { CompanyDto } from "./company.dto";

export interface BranchDto extends BaseDto {
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  status: string;
  timezone?: string;
  companyId: string;
  company?: CompanyDto;
}

export interface CreateBranchDto {
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  timezone?: string;
  companyId: string;
}

export interface UpdateBranchDto extends Partial<CreateBranchDto> {
  id: string;
}

export interface ToggleBranchStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterBranchDto {
  code?: string;
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  companyId?: string;
  timezone?: string;
  isDeleted?: boolean;
}

export interface BranchSelectDto {
  id: string;
  code: string;
  name: string;
}
