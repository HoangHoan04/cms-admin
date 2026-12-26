import type {
  CreateEmergencyBroadcastDto,
  EmergencyBroadcastDto,
  FilterEmergencyBroadcastDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleEmergencyBroadcastStatusDto,
  UpdateEmergencyBroadcastDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationEmergencyBroadcast = (
  params: PaginationDto<FilterEmergencyBroadcastDto>,
) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<EmergencyBroadcastDto>>({
    queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useEmergencyBroadcastDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery<{
    data: EmergencyBroadcastDto;
  }>({
    queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.FIND_BY_ID, id],
    queryFn: () => rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.FIND_BY_ID, { id }),
    enabled: !!id,
  });

  return { data: data?.data, isLoading, refetch };
};

export const useCreateEmergencyBroadcast = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onCreate, isPending: isLoading } = useMutation({
    mutationFn: (body: CreateEmergencyBroadcastDto) =>
      rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.CREATE, body) as Promise<
        SuccessResponse<EmergencyBroadcastDto>
      >,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: res.message || "Tạo phát khẩn cấp thành công. Thiết bị sẽ cập nhật ngay.",
        timeout: 4000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Có lỗi xảy ra khi tạo phát khẩn cấp",
        timeout: 4000,
      });
    },
  });

  return { onCreate, isLoading };
};

export const useUpdateEmergencyBroadcast = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdate, isPending: isLoading } = useMutation({
    mutationFn: (body: UpdateEmergencyBroadcastDto) =>
      rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.UPDATE, body) as Promise<
        SuccessResponse<EmergencyBroadcastDto>
      >,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: res.message || "Cập nhật phát khẩn cấp thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Có lỗi xảy ra khi cập nhật phát khẩn cấp",
        timeout: 4000,
      });
    },
  });

  return { onUpdate, isLoading };
};

export const useDeleteEmergencyBroadcast = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onDelete, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.post(API_ENDPOINTS.EMERGENCY_BROADCAST.DELETE, {
        id,
      }) as Promise<SuccessResponse>,
    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION],
      });
      showToast({
        type: "success",
        title: "Đã xóa",
        message: res.message || "Xóa phát khẩn cấp thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Có lỗi xảy ra khi xóa phát khẩn cấp",
        timeout: 4000,
      });
    },
  });

  return { onDelete, isLoading };
};

export const useToggleEmergencyBroadcastStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (body: ToggleEmergencyBroadcastStatusDto) =>
      rootApiService.post(
        API_ENDPOINTS.EMERGENCY_BROADCAST.TOGGLE_STATUS,
        body,
      ) as Promise<SuccessResponse>,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMERGENCY_BROADCAST.PAGINATION],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: res.message || "Cập nhật trạng thái thành công. Thiết bị sẽ cập nhật ngay.",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Có lỗi xảy ra",
        timeout: 4000,
      });
    },
  });

  return { onToggleStatus, isLoading };
};
