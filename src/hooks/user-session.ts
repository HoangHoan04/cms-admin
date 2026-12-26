import type {
  FilterSessionDto,
  LockDeviceReq,
  LoginSessionDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  UnlockDeviceReq,
  VerifySessionManagerPasswordReq,
} from "@/dto";
import { authService } from "@/services";
import { API_ENDPOINTS } from "@/services/endpoint";
import { sessionManagerCache } from "@/utils";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationSessions = (
  params: PaginationDto<FilterSessionDto>,
  enabled = true,
) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<LoginSessionDto>>({
    queryKey: [API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => authService.paginationSessions(params),
    enabled: enabled && !!sessionManagerCache.get(),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useVerifySessionManagerPassword = () => {
  const { showToast } = useToast();

  const { mutateAsync: verifyPassword, isPending: isLoading } = useMutation({
    mutationFn: (data: VerifySessionManagerPasswordReq) =>
      authService.verifySessionManagerPassword(data),
    onSuccess: (res) => {
      showToast({
        type: "success",
        message: res.message || "Xác thực thành công",
        title: "Thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Mật khẩu không chính xác",
        title: "Lỗi",
        timeout: 3000,
      });
    },
  });

  return { verifyPassword, isLoading };
};

export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: revokeSession, isPending: isLoading } = useMutation({
    mutationFn: (id: string) => authService.revokeSession(id),
    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Thu hồi phiên thành công",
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

  return { revokeSession, isLoading };
};

export const useLockDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: lockDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: LockDeviceReq) => authService.lockDevice(data),
    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Khóa thiết bị thành công",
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

  return { lockDevice, isLoading };
};

export const useUnlockDevice = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: unlockDevice, isPending: isLoading } = useMutation({
    mutationFn: (data: UnlockDeviceReq) => authService.unlockDevice(data),
    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Mở khóa thiết bị thành công",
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

  return { unlockDevice, isLoading };
};

export const useCleanTokens = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: cleanTokens, isPending: isLoading } = useMutation({
    mutationFn: () => authService.cleanTokens(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Dọn dẹp phiên thành công",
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

  return { cleanTokens, isLoading };
};
