import type { ActionLogDto, ActionLogFilterDto, PageResponse, PaginationDto } from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const usePaginationActionLog = (params: PaginationDto<ActionLogFilterDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<ActionLogDto>>({
    queryKey: [API_ENDPOINTS.ACTION_LOG, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.ACTION_LOG, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};
