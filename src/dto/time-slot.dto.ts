import type { BaseDto } from "./common";

export interface TimeSlotDto extends BaseDto {
  name: string;
  startTime: string;
  endTime: string;
  description?: string;
  exceptions?: any;
}

export interface CreateTimeSlotDto {
  name: string;
  startTime: string;
  endTime: string;
  description?: string;
  exceptions?: string[] | { date: string; note?: string }[];
}

export interface UpdateTimeSlotDto extends Partial<CreateTimeSlotDto> {
  id: string;
}

export interface FilterTimeSlotDto {
  name?: string;
  isDeleted?: boolean;
}

export interface TimeSlotSelectDto {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}
