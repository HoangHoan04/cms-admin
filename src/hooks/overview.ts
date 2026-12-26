import type { PlaylistTargetType } from "@/common/enums";
import type {
  DeviceDto,
  EmergencyBroadcastDto,
  PageResponse,
  PlaylistDto,
  PlaylistTargetDto,
  SuccessResponse,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useQuery } from "@tanstack/react-query";

const REFRESH_MS = 30_000;

/** Toàn bộ thiết bị đang dùng, tự làm mới. Dùng chung cho Tổng quan, Giám sát, menu và chuông báo. */
export const useAllDevices = (enabled = true) => {
  const query = useQuery<PageResponse<DeviceDto>>({
    queryKey: [API_ENDPOINTS.DEVICE.PAGINATION, "all"],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.DEVICE.PAGINATION, {
        skip: 0,
        take: 1000,
        where: { isDeleted: false },
      }),
    refetchInterval: REFRESH_MS,
    enabled,
  });
  return { ...query, data: query.data?.data ?? [] };
};

export const usePendingPlaylists = (enabled = true) => {
  const query = useQuery<PageResponse<PlaylistDto>>({
    queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION, "pending"],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.PAGINATION, {
        skip: 0,
        take: 5,
        where: { approvalStatus: "PENDING_APPROVAL", isDeleted: false },
      }),
    refetchInterval: REFRESH_MS * 2,
    enabled,
  });
  return { ...query, data: query.data?.data ?? [], total: query.data?.total ?? 0 };
};

/** Các đợt khẩn cấp đang phát ngay lúc này */
export const useActiveEmergencies = (enabled = true) => {
  const query = useQuery<PageResponse<EmergencyBroadcastDto>>({
    queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION, "active"],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION, {
        skip: 0,
        take: 50,
        where: { isActive: true },
      }),
    refetchInterval: REFRESH_MS,
    enabled,
  });
  const now = query.dataUpdatedAt;
  const data = (query.data?.data ?? []).filter(
    (e) =>
      e.isActive && new Date(e.startsAt).getTime() <= now && new Date(e.expiresAt).getTime() > now,
  );
  return { ...query, data };
};

/** Mọi lịch phát của các danh sách phát đã duyệt trong công ty */
export const useAllPlaylistTargets = (enabled = true) => {
  const query = useQuery<SuccessResponse<PlaylistTargetDto[]>>({
    queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST, "all"],
    queryFn: () => rootApiService.post(API_ENDPOINTS.PLAYLIST_TARGET.LIST, {}),
    enabled,
  });
  return { ...query, data: query.data?.data ?? [] };
};

/** Đếm số màn hình thuộc một nơi phát */
export const useTargetDeviceCount = () => {
  const { data: devices } = useAllDevices();
  return (type: PlaylistTargetType, refId?: string) =>
    devices.filter(
      (d) =>
        type === "ALL" ||
        (type === "BRANCH" && d.branchId === refId) ||
        (type === "DEVICE_GROUP" && d.groupId === refId) ||
        (type === "DEVICE" && d.id === refId),
    ).length;
};
