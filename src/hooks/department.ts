import type {
  CreateDepartmentDto,
  DepartmentDto,
  DepartmentSelectDto,
  FilterDepartmentDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleDepartmentStatusDto,
  UpdateDepartmentDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationDepartment = (params: PaginationDto<FilterDepartmentDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<DepartmentDto>>({
    queryKey: [API_ENDPOINTS.DEPARTMENT.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.DEPARTMENT.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useDepartmentDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: DepartmentDto }>({
    queryKey: [API_ENDPOINTS.DEPARTMENT.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEPARTMENT.FIND_BY_ID, {
        id,
      });
      return res as { data: DepartmentDto };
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

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateDepartment, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateDepartmentDto) =>
      rootApiService.post(API_ENDPOINTS.DEPARTMENT.CREATE, data) as Promise<
        SuccessResponse<DepartmentDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEPARTMENT.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo phòng ban thành công",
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

  return { onCreateDepartment, isLoading };
};

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateDepartment, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateDepartmentDto) =>
      rootApiService.post(API_ENDPOINTS.DEPARTMENT.UPDATE, data) as Promise<
        SuccessResponse<DepartmentDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEPARTMENT.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật phòng ban thành công",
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

  return { onUpdateDepartment, isLoading };
};

export const useToggleDepartmentStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleDepartmentStatusDto) =>
      rootApiService.post(API_ENDPOINTS.DEPARTMENT.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEPARTMENT.PAGINATION],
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

export const useSelectBoxDepartment = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<DepartmentSelectDto[]>>({
    queryKey: [API_ENDPOINTS.DEPARTMENT.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.DEPARTMENT.SELECT_BOX);
      return res as SuccessResponse<DepartmentSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
