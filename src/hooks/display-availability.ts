import type {
  DeviceTimelineResponseDto,
  DisplayAvailabilityDeviceItemDto,
  DisplayAvailabilityFilterDto,
  DisplayAvailabilityKpiDto,
  DisplayAvailabilityTrendDto,
  PageResponse,
  PaginationDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const usePaginationDisplayAvailability = (
  params: PaginationDto<DisplayAvailabilityFilterDto>,
) => {
  const { data, isLoading, refetch, error } = useQuery<
    PageResponse<DisplayAvailabilityDeviceItemDto>
  >({
    queryKey: [API_ENDPOINTS.DISPLAY_AVAILABILITY.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () =>
      rootApiService.post(
        API_ENDPOINTS.DISPLAY_AVAILABILITY.PAGINATION,
        params,
      ),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useDisplayAvailabilityKpi = (
  filter: DisplayAvailabilityFilterDto,
) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: DisplayAvailabilityKpiDto;
  }>({
    queryKey: [API_ENDPOINTS.DISPLAY_AVAILABILITY.KPI_STATS, filter],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.DISPLAY_AVAILABILITY.KPI_STATS, filter),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useDisplayAvailabilityTrend = (
  filter: DisplayAvailabilityFilterDto,
) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: DisplayAvailabilityTrendDto[];
  }>({
    queryKey: [API_ENDPOINTS.DISPLAY_AVAILABILITY.TREND, filter],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.DISPLAY_AVAILABILITY.TREND, filter),
  });

  return {
    data: data?.data || [],
    isLoading,
    refetch,
    error,
  };
};

export const useDeviceTimeline = (
  deviceId?: string | null,
  filter?: { fromDate?: string; toDate?: string },
) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: DeviceTimelineResponseDto;
  }>({
    queryKey: [
      API_ENDPOINTS.DISPLAY_AVAILABILITY.DEVICE_TIMELINE,
      deviceId,
      filter,
    ],
    queryFn: () => {
      const query = new URLSearchParams();
      if (filter?.fromDate) query.append("fromDate", filter.fromDate);
      if (filter?.toDate) query.append("toDate", filter.toDate);
      const qs = query.toString() ? `?${query.toString()}` : "";
      return rootApiService.get(
        `${API_ENDPOINTS.DISPLAY_AVAILABILITY.DEVICE_TIMELINE}/${deviceId}${qs}`,
      );
    },
    enabled: !!deviceId,
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
