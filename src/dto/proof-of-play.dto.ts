import type { BaseDto } from "./common";

export interface ProofOfPlayDto extends BaseDto {
  deviceId: string;
  mediaId: string;
  playlistId?: string;
  playedAt: string;
  durationServed: number;
  status: string;
  device?: {
    id: string;
    name: string;
    deviceCode?: string;
  } | null;
  media?: {
    id: string;
    name: string;
    fileType: string;
    fileSize?: number;
    duration?: number;
  } | null;
  playlist?: {
    id: string;
    name: string;
  } | null;
}

export interface ProofOfPlayFilterDto {
  deviceId?: string;
  mediaId?: string;
  playlistId?: string;
  status?: string;
  filterDateRange?: {
    fromDate: string;
    toDate: string;
  };
}

export interface ProofOfPlayKpiDto {
  totalPlays: number;
  totalDurationServedSec: number;
  totalDevices: number;
  successRate: number;
}

export interface ProofOfPlayDailyTrendDto {
  date: string;
  count: number;
}
