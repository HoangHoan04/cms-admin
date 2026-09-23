export interface DisplayAvailabilityFilterDto {
  branchId?: string;
  groupId?: string;
  status?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  filterDateRange?: {
    fromDate?: string;
    toDate?: string;
  };
}

export interface DisplayAvailabilityKpiDto {
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  errorDevices: number;
  avgAvailabilityRate: number;
  totalUptimeHours: number;
  totalDowntimeHours: number;
  avgCpuUsage: number;
  avgRamUsage: number;
  avgTemperature: number;
}

export interface DisplayAvailabilityTrendDto {
  date: string;
  uptimeRate: number;
  onlineCount: number;
  offlineCount: number;
  avgCpu: number;
  avgRam: number;
  avgTemp: number;
}

export interface DisplayAvailabilityDeviceItemDto {
  id: string;
  name: string;
  deviceCode: string;
  status: string;
  ipAddress?: string;
  osType?: string;
  appVersion?: string;
  orientation?: string;
  lastPingAt?: string;
  branch?: { id: string; name: string } | null;
  deviceGroup?: { id: string; name: string } | null;
  screenResolution?: {
    id: string;
    name: string;
    width: number;
    height: number;
  } | null;
  uptimeRate: number;
  uptimeHours: number;
  downtimeHours: number;
  avgCpu?: number | null;
  avgRam?: number | null;
  avgTemp?: number | null;
  totalHeartbeats: number;
}

export interface DeviceHeartbeatRecordDto {
  id: string;
  cpuUsage?: number | null;
  ramUsage?: number | null;
  temperature?: number | null;
  storageFreeMb?: number | null;
  networkType?: string | null;
  appVersion?: string | null;
  createdAt: string;
}

export interface DeviceTimelineResponseDto {
  device: {
    id: string;
    name: string;
    deviceCode: string;
    status: string;
    ipAddress?: string;
    appVersion?: string;
    lastPingAt?: string;
    branchName?: string;
    groupName?: string;
  };
  heartbeats: DeviceHeartbeatRecordDto[];
}
