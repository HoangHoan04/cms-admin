import type {
  BranchDto,
  BranchSelectDto,
  CreateBranchDto,
  FilterBranchDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleBranchStatusDto,
  UpdateBranchDto,
} from "@/dto";
import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationBranch = (params: PaginationDto<FilterBranchDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<BranchDto>>({
    queryKey: [API_ENDPOINTS.BRANCH.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.BRANCH.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useBranchDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: BranchDto }>({
    queryKey: [API_ENDPOINTS.BRANCH.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.BRANCH.FIND_BY_ID, {
        id,
      });
      return res as { data: BranchDto };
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

export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateBranch, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateBranchDto) =>
      rootApiService.post(API_ENDPOINTS.BRANCH.CREATE, data) as Promise<SuccessResponse<BranchDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.BRANCH.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo chi nhánh thành công",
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

  return { onCreateBranch, isLoading };
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateBranch, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateBranchDto) =>
      rootApiService.post(API_ENDPOINTS.BRANCH.UPDATE, data) as Promise<SuccessResponse<BranchDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.BRANCH.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật chi nhánh thành công",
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

  return { onUpdateBranch, isLoading };
};

export const useToggleBranchStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleBranchStatusDto) =>
      rootApiService.post(API_ENDPOINTS.BRANCH.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.BRANCH.PAGINATION],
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

export const useSelectBoxBranch = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<BranchSelectDto[]>>({
    queryKey: [API_ENDPOINTS.BRANCH.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.BRANCH.SELECT_BOX);
      return res as SuccessResponse<BranchSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
