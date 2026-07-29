import type {
  CreateDeviceGroupDto,
  DeviceGroupDto,
  DeviceGroupSelectDto,
  FilterDeviceGroupDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleDeviceGroupStatusDto,
  UpdateDeviceGroupDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationDeviceGroup = (params: PaginationDto<FilterDeviceGroupDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<DeviceGroupDto>>({
    queryKey: [API_ENDPOINTS.DEVICE_GROUP.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.DEVICE_GROUP.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useDeviceGroupDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{
    data: DeviceGroupDto;
  }>({
    queryKey: [API_ENDPOINTS.DEVICE_GROUP.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEVICE_GROUP.FIND_BY_ID, { id });
      return res as { data: DeviceGroupDto };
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

export const useCreateDeviceGroup = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateDeviceGroup, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateDeviceGroupDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE_GROUP.CREATE, data) as Promise<
        SuccessResponse<DeviceGroupDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE_GROUP.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo nhóm thiết bị thành công",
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

  return { onCreateDeviceGroup, isLoading };
};

export const useUpdateDeviceGroup = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateDeviceGroup, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateDeviceGroupDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE_GROUP.UPDATE, data) as Promise<
        SuccessResponse<DeviceGroupDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE_GROUP.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật nhóm thiết bị thành công",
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

  return { onUpdateDeviceGroup, isLoading };
};

export const useToggleDeviceGroupStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleDeviceGroupStatusDto) =>
      rootApiService.post(
        API_ENDPOINTS.DEVICE_GROUP.TOGGLE_STATUS,
        data,
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE_GROUP.PAGINATION],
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

export const useSelectBoxDeviceGroup = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<DeviceGroupSelectDto[]>>({
    queryKey: [API_ENDPOINTS.DEVICE_GROUP.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEVICE_GROUP.SELECT_BOX);
      return res as SuccessResponse<DeviceGroupSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
