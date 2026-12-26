import type {
  FilterUserDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleUserStatusDto,
  UserDto,
  UserSelectDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationUser = (params: PaginationDto<FilterUserDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<UserDto>>({
    queryKey: [API_ENDPOINTS.USER.PAGINATION, params],
    placeholderData: keepPreviousData,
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

export const useToggleUserStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleUserStatusDto) =>
      rootApiService.post(API_ENDPOINTS.USER.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.USER.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật trạng thái thành công",
        title: "Thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Có lỗi xảy ra",
        title: "Lỗi",
        timeout: 3000,
      });
    },
  });

  return { onToggleStatus, isLoading };
};
