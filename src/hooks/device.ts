import type {
  DeviceCommandDto,
  DeviceDto,
  DeviceHeartbeatDto,
  DeviceSelectDto,
  FilterDeviceDto,
  PageResponse,
  PaginationDto,
  PairDeviceDto,
  RemoteScreenshotDto,
  SendCommandDto,
  SuccessResponse,
  ToggleDeviceStatusDto,
  UpdateDeviceDto,
} from "@/dto";

import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationDevice = (params: PaginationDto<FilterDeviceDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<DeviceDto>>({
    queryKey: [API_ENDPOINTS.DEVICE.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.DEVICE.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useSelectBoxDevice = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<DeviceSelectDto[]>>({
    queryKey: [API_ENDPOINTS.DEVICE.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEVICE.SELECT_BOX);
      return res as SuccessResponse<DeviceSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useDeviceDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: DeviceDto }>({
    queryKey: [API_ENDPOINTS.DEVICE.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEVICE.FIND_BY_ID, {
        id,
      });
      return res as { data: DeviceDto };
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

export const usePairDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onPairDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: PairDeviceDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.PAIR, data) as Promise<SuccessResponse<DeviceDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Kết nối thiết bị thành công",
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

  return { onPairDevice, isLoading };
};

export const useToggleDeviceStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleDeviceStatusDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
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

export const useSendDeviceCommand = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onSendCommand, isPending: isLoading } = useMutation({
    mutationFn: (data: SendCommandDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.SEND_COMMAND, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DEVICE.COMMANDS] });
      showToast({
        type: "success",
        message: res.message || "Gửi lệnh thành công",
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

  return { onSendCommand, isLoading };
};

export const useUpdateDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdateDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateDeviceDto) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.UPDATE, data) as Promise<SuccessResponse<DeviceDto>>,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật thiết bị thành công",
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

  return { onUpdateDevice, isLoading };
};

export const useDeviceCommands = (deviceId: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<DeviceCommandDto[]>>({
    queryKey: [API_ENDPOINTS.DEVICE.COMMANDS, deviceId],
    queryFn: async () => {
      const res = await rootApiService.get(`${API_ENDPOINTS.DEVICE.COMMANDS}/${deviceId}`);
      return res as SuccessResponse<DeviceCommandDto[]>;
    },
    enabled: !!deviceId,
  });

  return { data: data?.data, isLoading, refetch, error };
};

export const useDeviceScreenshots = (deviceId: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<RemoteScreenshotDto[]>>({
    queryKey: [API_ENDPOINTS.DEVICE.SCREENSHOTS, deviceId],
    queryFn: async () => {
      const res = await rootApiService.get(`${API_ENDPOINTS.DEVICE.SCREENSHOTS}/${deviceId}`);
      return res as SuccessResponse<RemoteScreenshotDto[]>;
    },
    enabled: !!deviceId,
  });

  return { data: data?.data, isLoading, refetch, error };
};

export const useDeviceHeartbeats = (deviceId: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<DeviceHeartbeatDto[]>>({
    queryKey: [API_ENDPOINTS.DEVICE.HEARTBEATS, deviceId],
    queryFn: async () => {
      const res = await rootApiService.get(`${API_ENDPOINTS.DEVICE.HEARTBEATS}/${deviceId}`);
      return res as SuccessResponse<DeviceHeartbeatDto[]>;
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

export const useApproveDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onApproveDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: { id: string }) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.APPROVE, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Phê duyệt thiết bị thành công",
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

  return { onApproveDevice, isLoading };
};

export const useDeleteDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onDeleteDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: { id: string }) =>
      rootApiService.post(API_ENDPOINTS.DEVICE.DELETE, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Xóa thiết bị thành công",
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

  return { onDeleteDevice, isLoading };
};

export interface DiscoveredDeviceDto {
  id: string;
  deviceHintCode: string;
  osType: string;
  expiresAt: string;
  createdAt: string;
}

export const useDiscoverLocalDevices = (enabled: boolean = false) => {
  const { data, isLoading, refetch, error, isFetching } = useQuery<
    SuccessResponse<DiscoveredDeviceDto[]>
  >({
    queryKey: [API_ENDPOINTS.DEVICE.DISCOVER_LOCAL],
    queryFn: () => rootApiService.get(API_ENDPOINTS.DEVICE.DISCOVER_LOCAL),
    enabled,
    refetchOnWindowFocus: false,
  });

  return {
    data: data?.data || [],
    isLoading: isLoading || isFetching,
    refetch,
    error,
  };
};
