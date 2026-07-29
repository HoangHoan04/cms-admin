import type {
  CreateLayoutDto,
  FilterLayoutDto,
  LayoutDto,
  LayoutSelectDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleLayoutStatusDto,
  UpdateLayoutDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationLayout = (params: PaginationDto<FilterLayoutDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<LayoutDto>>({
    queryKey: [API_ENDPOINTS.LAYOUT.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.LAYOUT.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useLayoutDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: LayoutDto }>({
    queryKey: [API_ENDPOINTS.LAYOUT.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.LAYOUT.FIND_BY_ID, {
        id,
      });
      return res as { data: LayoutDto };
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

export const useCreateLayout = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateLayout, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateLayoutDto) =>
      rootApiService.post(API_ENDPOINTS.LAYOUT.CREATE, data) as Promise<SuccessResponse<LayoutDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.LAYOUT.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo layout thành công",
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

  return { onCreateLayout, isLoading };
};

export const useUpdateLayout = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateLayout, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateLayoutDto) =>
      rootApiService.post(API_ENDPOINTS.LAYOUT.UPDATE, data) as Promise<SuccessResponse<LayoutDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.LAYOUT.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật layout thành công",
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

  return { onUpdateLayout, isLoading };
};

export const useToggleLayoutStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleLayoutStatusDto) =>
      rootApiService.post(API_ENDPOINTS.LAYOUT.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.LAYOUT.PAGINATION],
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

export const useSelectBoxLayout = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<LayoutSelectDto[]>>({
    queryKey: [API_ENDPOINTS.LAYOUT.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.LAYOUT.SELECT_BOX);
      return res as SuccessResponse<LayoutSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
