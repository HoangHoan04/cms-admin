import type {
  PageResponse,
  PaginationDto,
  ProofOfPlayDailyTrendDto,
  ProofOfPlayDto,
  ProofOfPlayFilterDto,
  ProofOfPlayKpiDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const usePaginationProofOfPlay = (params: PaginationDto<ProofOfPlayFilterDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<ProofOfPlayDto>>({
    queryKey: [API_ENDPOINTS.PROOF_OF_PLAY.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.PROOF_OF_PLAY.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useProofOfPlayKpiStats = (where: ProofOfPlayFilterDto) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: ProofOfPlayKpiDto;
  }>({
    queryKey: [API_ENDPOINTS.PROOF_OF_PLAY.KPI_STATS, where],
    queryFn: () => rootApiService.post(API_ENDPOINTS.PROOF_OF_PLAY.KPI_STATS, where),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useProofOfPlayDailyTrend = (where: ProofOfPlayFilterDto) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: ProofOfPlayDailyTrendDto[];
  }>({
    queryKey: [API_ENDPOINTS.PROOF_OF_PLAY.DAILY_TREND, where],
    queryFn: () => rootApiService.post(API_ENDPOINTS.PROOF_OF_PLAY.DAILY_TREND, where),
  });

  return {
    data: data?.data || [],
    isLoading,
    refetch,
    error,
  };
};
