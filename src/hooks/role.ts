import type {
  CreateRoleDto,
  FilterRoleDto,
  PageResponse,
  PaginationDto,
  RoleDto,
  RoleSelectDto,
  SuccessResponse,
  UpdateRoleDto,
} from "@/dto";
import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationRole = (params: PaginationDto<FilterRoleDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<RoleDto>>({
    queryKey: [API_ENDPOINTS.ROLE.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.ROLE.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useRoleDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: RoleDto }>({
    queryKey: [API_ENDPOINTS.ROLE.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.FIND_BY_ID, {
        id,
      });
      return res as { data: RoleDto };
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

export const useCreateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateRole, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateRoleDto) =>
      rootApiService.post(API_ENDPOINTS.ROLE.CREATE, data) as Promise<SuccessResponse<RoleDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo vai trò thành công",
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

  return { onCreateRole, isLoading };
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateRole, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateRoleDto) =>
      rootApiService.post(API_ENDPOINTS.ROLE.UPDATE, data) as Promise<SuccessResponse<RoleDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật vai trò thành công",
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

  return { onUpdateRole, isLoading };
};

export const useToggleRoleStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: { id: string }) =>
      rootApiService.post(API_ENDPOINTS.ROLE.TOGGLE_STATUS, {
        id: data.id,
      }) as Promise<SuccessResponse>,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: "Cập nhật trạng thái thành công",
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

export const useSelectBoxRole = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<RoleSelectDto[]>>({
    queryKey: [API_ENDPOINTS.ROLE.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.SELECT_BOX);
      return res as SuccessResponse<RoleSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useAssignRoleToUser = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { mutateAsync: onAssignRole, isPending: isLoading } = useMutation({
    mutationFn: (data: { roleId: string; lstEmployeeId: string[] }) =>
      rootApiService.post(API_ENDPOINTS.ROLE.ASSIGN_TO_USER, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Gán vai trò thành công",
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

  return { onAssignRole, isLoading };
};

export const useRemoveRoleFromUser = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { mutateAsync: onRemoveRole, isPending: isLoading } = useMutation({
    mutationFn: (data: { roleId: string; lstEmployeeId: string[] }) =>
      rootApiService.post(API_ENDPOINTS.ROLE.REMOVE_FROM_USER, data) as Promise<SuccessResponse>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Xóa vai trò thành công",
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

  return { onRemoveRole, isLoading };
};

export const useRolesByUser = (employeeId: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: [API_ENDPOINTS.ROLE.GET_ROLES_BY_USER, employeeId],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.GET_ROLES_BY_USER, {
        id: employeeId,
      });
      return res as {
        treeNode: any[];
        lstChecked: string[];
        lstRoleId: string[];
      };
    },
    enabled: !!employeeId,
  });

  return {
    data: data?.lstRoleId || [],
    isLoading,
    refetch,
  };
};

export const useLoadRoleTreeNode = (id: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: [API_ENDPOINTS.ROLE.LOAD_ROLE_NODE, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.LOAD_ROLE_NODE, {
        id,
      });
      return res as {
        treeNode: any[];
        lstChecked: string[];
        lstAllKey: string[];
      };
    },
    enabled: !!id,
  });

  return {
    treeNode: data?.treeNode || [],
    lstChecked: data?.lstChecked || [],
    lstAllKey: data?.lstAllKey || [],
    isLoading,
    refetch,
  };
};

export const useLoadRoleTreeNodeByEmployee = (id: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: [API_ENDPOINTS.ROLE.GET_ROLES_BY_USER, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.GET_ROLES_BY_USER, { id });
      return res as {
        treeNode: any[];
        lstChecked: string[];
        lstRoleId: string[];
      };
    },
    enabled: !!id,
  });

  return {
    treeNode: data?.treeNode || [],
    lstChecked: data?.lstChecked || [],
    lstRoleId: data?.lstRoleId || [],
    isLoading,
    refetch,
  };
};

export const useUpdatePermission = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdatePermission, isPending: isLoading } = useMutation({
    mutationFn: (data: { roleId: string; lstChecked: string[] }) =>
      rootApiService.post(API_ENDPOINTS.ROLE.UPDATE_PERMISSION, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.ROLE.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật phân quyền thành công",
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

  return { onUpdatePermission, isLoading };
};

export const useEmployeeByRole = (id: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: [API_ENDPOINTS.ROLE.LOAD_EMPLOYEE_BY_ROLE, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.LOAD_EMPLOYEE_BY_ROLE, { id });
      return res as any[];
    },
    enabled: !!id,
  });

  return {
    data: data || [],
    isLoading,
    refetch,
  };
};

export const useEmployeeNotInRole = (id: string | undefined | null) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: [API_ENDPOINTS.ROLE.LOAD_EMPLOYEE_NOT_IN_ROLE, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.ROLE.LOAD_EMPLOYEE_NOT_IN_ROLE, { id });
      return res as any[];
    },
    enabled: !!id,
  });

  return {
    data: data || [],
    isLoading,
    refetch,
  };
};
