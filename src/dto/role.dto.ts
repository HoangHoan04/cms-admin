import type { BaseDto } from "./common";
import type { CompanyDto } from "./company.dto";

export interface RoleDto extends BaseDto {
  companyId: string;
  code: string;
  name: string;
  company?: CompanyDto;
  isDeleted: boolean;
  description?: string;
  roleStringify?: string;
  lstPathApiAccess?: string;
  lstPathApiNoAccess?: string;
  /** Chỉ có trong danh sách phân trang */
  employees?: { id: string; fullName: string }[];
}

export interface CreateRoleDto {
  companyId: string;
  code: string;
  name: string;
  description?: string;
}

export interface UpdateRoleDto {
  id: string;
  name: string;
  description?: string;
}

export interface FilterRoleDto {
  code?: string;
  name?: string;
  isDeleted?: boolean;
}

export interface RoleSelectDto {
  id: string;
  code: string;
  name: string;
}

export interface TreeNode {
  title: string;
  key: string;
  code?: string;
  children?: TreeNode[];
  expanded?: boolean;
  checked?: boolean;
  selected?: boolean;
  isLeaf?: boolean;
  pathApis?: string[];
  pathWebs?: string[];
  lstCode?: any[];
}

export interface RoleDataResponse {
  treeNode: TreeNode[];
  lstChecked: string[];
  lstRoleId: string[];
}
