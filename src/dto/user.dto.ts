import type { BaseDto } from "./common";
import type { EmployeeDto } from "./employee.dto";

export interface UserDto extends BaseDto {
  username: string;
  password?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  status: string;
  isAdmin: boolean;
  companyId: string;
  branchId?: string;
  employeeId?: string;
  employee?: EmployeeDto;
  lastLoginAt?: Date;
}

export interface FilterUserDto {
  username?: string;
  companyId?: string;
  branchId?: string;
  status?: string;
  isDeleted?: boolean;
}

export interface UserSelectDto {
  id: string;
  code: string;
  name: string;
}

export interface ToggleUserStatusDto {
  id: string;
  isDeleted: boolean;
}
