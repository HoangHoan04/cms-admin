import type { BranchDto } from "./branch.dto";
import type { BaseDto } from "./common";
import type { CompanyDto } from "./company.dto";
import type { DepartmentDto } from "./department.dto";

export interface EmployeeDto extends BaseDto {
  code: string;
  fullName: string;
  email?: string;
  phone?: string;
  position?: string;
  gender?: string;
  dateOfBirth?: Date;
  hireDate?: Date;
  terminationDate?: Date;
  avatarUrl?: string;
  status: string;
  companyId?: string;
  company?: CompanyDto;
  branchId?: string;
  branch?: BranchDto;
  departmentId?: string;
  department?: DepartmentDto;
}

export interface CreateEmployeeDto {
  code: string;
  fullName: string;
  email?: string;
  phone?: string;
  position?: string;
  gender?: string;
  dateOfBirth?: Date;
  hireDate?: Date;
  terminationDate?: Date;
  avatarUrl?: string;
  status?: string;
  companyId?: string;
  branchId?: string;
  departmentId?: string;
}

export interface UpdateEmployeeDto extends Partial<CreateEmployeeDto> {
  id: string;
}

export interface ToggleEmployeeStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface FilterEmployeeDto {
  code?: string;
  name?: string;
  email?: string;
  phone?: string;
  position?: string;
  companyId?: string;
  branchId?: string;
  departmentId?: string;
  isDeleted?: boolean;
}

export interface EmployeeSelectDto {
  id: string;
  code: string;
  fullName: string;
}

/** Mật khẩu ban đầu, máy chủ chỉ trả về một lần lúc tạo nhân viên */
export interface EmployeeAccountDto {
  username: string;
  password: string;
}
