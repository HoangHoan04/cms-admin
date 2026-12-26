import type { ApprovalStatus, MediaFileType, PlaylistTargetType } from "@/common/enums";
import type { BaseDto, PaginationDto } from "./common";
import type { LayoutDto } from "./layout.dto";
import type { MediaDto } from "./media.dto";
import type { TimeSlotDto } from "./time-slot.dto";

export interface PlaylistDto extends BaseDto {
  name: string;
  layoutId: string;
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: string | Date;
  layout?: LayoutDto;
  playlistItems?: PlaylistItemDto[];
  playlistTargets?: PlaylistTargetDto[];
  /** Các trường tóm tắt dưới đây chỉ có trong danh sách phân trang */
  itemCount?: number;
  targetCount?: number;
  timeSlots?: { startTime: string; endTime: string }[];
  thumbnail?: { fileUrl: string; fileType: MediaFileType } | null;
  createdByName?: string | null;
}

export interface PlaylistItemDto extends BaseDto {
  playlistId: string;
  mediaId: string;
  zoneId: string;
  sortOrder: number;
  displayDuration: number;
  media?: MediaDto;
}

export interface PlaylistTargetDto extends BaseDto {
  playlistId: string;
  timeSlotId?: string;
  targetType: PlaylistTargetType;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
  startDate: string;
  endDate: string;
  recurrenceType?: string;
  recurrenceInterval?: number;
  recurrenceDaysOfWeek?: string;
  recurrenceEndDate?: string;
  priority: number;
  isActive: boolean;
  eventName?: string;
  timeSlot?: TimeSlotDto;
  device?: { id: string; name?: string; deviceCode?: string };
  branch?: { id: string; name?: string };
  deviceGroup?: { id: string; name?: string };
  playlist?: PlaylistDto;
}

export interface CreatePlaylistDto {
  name: string;
  layoutId: string;
}

export interface UpdatePlaylistDto extends Partial<CreatePlaylistDto> {
  id: string;
}

export interface FilterPlaylistDto {
  name?: string;
  approvalStatus?: string;
  layoutId?: string;
  isDeleted?: boolean;
}

export type PaginationPlaylistDto = PaginationDto<FilterPlaylistDto>;

export interface TogglePlaylistStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface RejectPlaylistDto {
  id: string;
  reason?: string;
}

export interface AddPlaylistItemDto {
  playlistId: string;
  mediaId: string;
  zoneId: string;
  sortOrder?: number;
  displayDuration?: number;
}

export interface UpdatePlaylistItemDto extends Partial<AddPlaylistItemDto> {
  id: string;
}

export interface ReorderPlaylistItemDto {
  id: string;
  sortOrder: number;
}

export interface ReorderPlaylistItemsDto {
  playlistId: string;
  items: ReorderPlaylistItemDto[];
}

export interface ListPlaylistItemsDto {
  playlistId: string;
  zoneId?: string;
}

export interface CreatePlaylistTargetDto {
  playlistId: string;
  timeSlotId?: string;
  targetType: PlaylistTargetType;
  targetRefId?: string;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
  startDate: string;
  endDate: string;
  recurrenceType?: string;
  recurrenceInterval?: number;
  recurrenceDaysOfWeek?: string | string[];
  recurrenceEndDate?: string;
  priority?: number;
  eventName?: string;
}

export interface UpdatePlaylistTargetDto extends Partial<CreatePlaylistTargetDto> {
  id: string;
}

export interface ListPlaylistTargetsDto {
  playlistId?: string;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
}

export interface TogglePlaylistTargetStatusDto {
  id: string;
  isActive: boolean;
}

export interface PlaylistSelectDto {
  id: string;
  name: string;
  layoutId: string;
  approvalStatus: ApprovalStatus;
}
