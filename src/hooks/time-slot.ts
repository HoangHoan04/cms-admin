import type {
  CreateTimeSlotDto,
  FilterTimeSlotDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  TimeSlotDto,
  TimeSlotSelectDto,
  UpdateTimeSlotDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useTimeSlotDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: TimeSlotDto }>({
    queryKey: [API_ENDPOINTS.TIME_SLOT.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.TIME_SLOT.FIND_BY_ID, {
        id,
      });
      return res as { data: TimeSlotDto };
    },
    enabled: !!id,
  });

  return { data: data?.data, isLoading, refetch, error };
};

export const usePaginationTimeSlot = (params: PaginationDto<FilterTimeSlotDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<TimeSlotDto>>({
    queryKey: [API_ENDPOINTS.TIME_SLOT.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.TIME_SLOT.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useSelectBoxTimeSlot = () => {
  const { data, isLoading } = useQuery<{ data: TimeSlotSelectDto[] }>({
    queryKey: [API_ENDPOINTS.TIME_SLOT.SELECT_BOX],
    queryFn: () =>
      rootApiService.post(API_ENDPOINTS.TIME_SLOT.SELECT_BOX, {}) as Promise<{
        data: TimeSlotSelectDto[];
      }>,
  });

  return { data: data?.data || [], isLoading };
};

export const useCreateTimeSlot = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onCreate, isPending: isLoading } = useMutation({
    mutationFn: (body: CreateTimeSlotDto) =>
      rootApiService.post(API_ENDPOINTS.TIME_SLOT.CREATE, body) as Promise<
        SuccessResponse<TimeSlotDto>
      >,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.TIME_SLOT.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.TIME_SLOT.SELECT_BOX],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: res.message || "Tạo khung giờ phát thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Không thể tạo khung giờ phát",
        timeout: 3000,
      });
    },
  });

  return { onCreate, isLoading };
};

export const useUpdateTimeSlot = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdate, isPending: isLoading } = useMutation({
    mutationFn: (body: UpdateTimeSlotDto) =>
      rootApiService.post(API_ENDPOINTS.TIME_SLOT.UPDATE, body) as Promise<
        SuccessResponse<TimeSlotDto>
      >,
    onSuccess: (res: SuccessResponse<TimeSlotDto>) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.TIME_SLOT.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.TIME_SLOT.SELECT_BOX],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: res.message || "Cập nhật khung giờ phát thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        title: "Lỗi",
        message: error?.message || "Không thể cập nhật khung giờ phát",
        timeout: 3000,
      });
    },
  });

  return { onUpdate, isLoading };
};

export const useToggleTimeSlotStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (body: { id: string }) =>
      rootApiService.post(API_ENDPOINTS.TIME_SLOT.TOGGLE_STATUS, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.TIME_SLOT.PAGINATION],
      });
      showToast({
        type: "success",
        title: "Thành công",
        message: "Cập nhật trạng thái thành công",
        timeout: 3000,
      });
    },
  });

  return { onToggleStatus, isLoading };
};
