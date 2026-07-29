import type { BaseDto } from "./common";

export interface CompanyDto extends BaseDto {
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  status: string;
  branches?: any[];
  departments?: any[];
  employees?: any[];
  roles?: any[];
  user?: any;
  media?: any;
  layouts?: any[];
  playlists?: any[];
  emergencyBroadcasts?: any[];
}

export interface CreateCompanyDto {
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface UpdateCompanyDto extends Partial<CreateCompanyDto> {
  id: string;
}

export interface ToggleCompanyStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterCompanyDto {
  code?: string;
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  isDeleted?: boolean;
}

export interface CompanySelectDto {
  id: string;
  code: string;
  name: string;
}
