import type {
  CreateScreenResolutionDto,
  FilterScreenResolutionDto,
  PageResponse,
  PaginationDto,
  ScreenResolutionDto,
  ScreenResolutionSelectDto,
  SuccessResponse,
  ToggleScreenResolutionStatusDto,
  UpdateScreenResolutionDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationScreenResolution = (params: PaginationDto<FilterScreenResolutionDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<ScreenResolutionDto>>({
    queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.SCREEN_RESOLUTION.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useScreenResolutionDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: ScreenResolutionDto;
  }>({
    queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.SCREEN_RESOLUTION.FIND_BY_ID, { id });
      return res as { data: ScreenResolutionDto };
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

export const useCreateScreenResolution = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateScreenResolution, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateScreenResolutionDto) =>
      rootApiService.post(API_ENDPOINTS.SCREEN_RESOLUTION.CREATE, data) as Promise<
        SuccessResponse<ScreenResolutionDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo độ phân giải thành công",
        title: "Thành công",
        timeout: 3000,
      });
      router.back();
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

  return { onCreateScreenResolution, isLoading };
};

export const useUpdateScreenResolution = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateScreenResolution, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateScreenResolutionDto) =>
      rootApiService.post(API_ENDPOINTS.SCREEN_RESOLUTION.UPDATE, data) as Promise<
        SuccessResponse<ScreenResolutionDto>
      >,

    onSuccess: (res: SuccessResponse<ScreenResolutionDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật độ phân giải thành công",
        title: "Thành công",
        timeout: 3000,
      });
      router.back();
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

  return { onUpdateScreenResolution, isLoading };
};

export const useToggleScreenResolutionStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleScreenResolutionStatusDto) =>
      rootApiService.post(
        API_ENDPOINTS.SCREEN_RESOLUTION.TOGGLE_STATUS,
        data,
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.PAGINATION],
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

export const useSelectBoxScreenResolution = () => {
  const { data, isLoading, refetch, error } = useQuery<
    SuccessResponse<ScreenResolutionSelectDto[]>
  >({
    queryKey: [API_ENDPOINTS.SCREEN_RESOLUTION.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.SCREEN_RESOLUTION.SELECT_BOX);
      return res as SuccessResponse<ScreenResolutionSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
