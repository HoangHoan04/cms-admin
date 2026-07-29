import type {
  CreateEmployeeDto,
  EmployeeDto,
  EmployeeSelectDto,
  FilterEmployeeDto,
  PageResponse,
  PaginationDto,
  RoleDataResponse,
  SuccessResponse,
  ToggleEmployeeStatusDto,
  UpdateEmployeeDto,
} from "@/dto";
import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
export const usePaginationEmployee = (params: PaginationDto<FilterEmployeeDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<EmployeeDto>>({
    queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.EMPLOYEE.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useEmployeeDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: EmployeeDto }>({
    queryKey: [API_ENDPOINTS.EMPLOYEE.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.EMPLOYEE.FIND_BY_ID, {
        id,
      });
      return res as { data: EmployeeDto };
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

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateEmployee, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateEmployeeDto) =>
      rootApiService.post(API_ENDPOINTS.EMPLOYEE.CREATE, data) as Promise<
        SuccessResponse<EmployeeDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo nhân viên thành công",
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

  return { onCreateEmployee, isLoading };
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateEmployee, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateEmployeeDto) =>
      rootApiService.post(API_ENDPOINTS.EMPLOYEE.UPDATE, data) as Promise<
        SuccessResponse<EmployeeDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật nhân viên thành công",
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

  return { onUpdateEmployee, isLoading };
};

export const useToggleEmployeeStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleEmployeeStatusDto) =>
      rootApiService.post(API_ENDPOINTS.EMPLOYEE.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.EMPLOYEE.PAGINATION],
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

export const useSelectBoxEmployee = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<EmployeeSelectDto[]>>({
    queryKey: [API_ENDPOINTS.EMPLOYEE.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.EMPLOYEE.SELECT_BOX);
      return res as SuccessResponse<EmployeeSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export function useEmployeeRolesQuery(selectedEmployeeId: string) {
  return useQuery<RoleDataResponse>({
    queryKey: [API_ENDPOINTS.ROLE.GET_ROLES_BY_USER, selectedEmployeeId],
    queryFn: async () => {
      const res = await rootApiService.get(
        `${API_ENDPOINTS.ROLE.GET_ROLES_BY_USER}${selectedEmployeeId}`,
      );
      return res as RoleDataResponse;
    },
    enabled: !!selectedEmployeeId,
  });
}
