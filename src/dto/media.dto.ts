import type { MediaFileType } from "@/common/enums";
import type { BaseDto, PaginationDto } from "./common";

export interface MediaDto extends BaseDto {
  name: string;
  fileUrl: string;
  fileType: MediaFileType;
  fileSize: number;
  duration?: number;
  checksum?: string;
  companyId?: string;
}

export interface CreateMediaDto {
  name: string;
  fileUrl: string;
  fileType: MediaFileType;
  fileSize: number;
  duration?: number;
  checksum?: string;
}

export interface UpdateMediaDto extends Partial<CreateMediaDto> {
  id: string;
}

export interface FilterMediaDto {
  name?: string;
  fileType?: string;
  isDeleted?: boolean;
}

export type PaginationMediaDto = PaginationDto<FilterMediaDto>;

export interface ImportYoutubeDto {
  youtubeUrl: string;
  mode?: "video" | "audio";
  quality?: "720p" | "1080p" | "best";
  name?: string;
}

export interface YoutubeVideoInfoDto {
  id: string;
  title: string;
  author: string;
  durationSeconds: number;
  durationText: string;
  thumbnail?: string;
  youtubeUrl: string;
}

export interface ToggleMediaStatusDto {
  id: string;
  isDeleted: boolean;
}

export interface MediaSelectDto {
  id: string;
  name: string;
  fileType: MediaFileType;
  fileUrl: string;
  duration?: number;
}
