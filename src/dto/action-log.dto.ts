import type { BaseDto } from "./common";

export interface ActionLogDto extends BaseDto {
  createdByCode: string;
  createdByName: string;
  createdNote?: string;
  actionType?: string;
  functionId: string;
  functionType: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  description?: string;
}

export interface ActionLogFilterDto {
  createdByCode?: string;
  createdByName?: string;
  actionType?: string;
  functionType?: string;
  functionId?: string;
  description?: string;
  fromDate?: string;
  toDate?: string;
}
