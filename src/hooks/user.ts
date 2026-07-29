import type {
  FilterUserDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  UserDto,
  UserSelectDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useQuery } from "@tanstack/react-query";

export const usePaginationUser = (params: PaginationDto<FilterUserDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<UserDto>>({
    queryKey: [API_ENDPOINTS.USER.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.USER.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useUserDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: UserDto }>({
    queryKey: [API_ENDPOINTS.USER.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.USER.FIND_BY_ID, {
        id,
      });
      return res as { data: UserDto };
    },
    enabled: !!id,
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useSelectBoxUser = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<UserSelectDto[]>>({
    queryKey: [API_ENDPOINTS.USER.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.USER.SELECT_BOX);
      return res as SuccessResponse<UserSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
