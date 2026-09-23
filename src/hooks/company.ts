import type {
    CompanyDto,
    CompanySelectDto,
    CreateCompanyDto,
    FilterCompanyDto,
    PageResponse,
    PaginationDto,
    SuccessResponse,
    ToggleCompanyStatusDto,
    UpdateCompanyDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationCompany = (params: PaginationDto<FilterCompanyDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<CompanyDto>>({
    queryKey: [API_ENDPOINTS.COMPANY.PAGINATION, params],
    queryFn: () => rootApiService.post(API_ENDPOINTS.COMPANY.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useCompanyDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: CompanyDto }>({
    queryKey: [API_ENDPOINTS.COMPANY.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.COMPANY.FIND_BY_ID, {
        id,
      });
      return res as { data: CompanyDto };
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

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreateCompany, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateCompanyDto) =>
      rootApiService.post(API_ENDPOINTS.COMPANY.CREATE, data) as Promise<
        SuccessResponse<CompanyDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.COMPANY.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo công ty thành công",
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

  return { onCreateCompany, isLoading };
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdateCompany, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateCompanyDto) =>
      rootApiService.post(API_ENDPOINTS.COMPANY.UPDATE, data) as Promise<
        SuccessResponse<CompanyDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.COMPANY.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật công ty thành công",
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

  return { onUpdateCompany, isLoading };
};

export const useToggleCompanyStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleCompanyStatusDto) =>
      rootApiService.post(API_ENDPOINTS.COMPANY.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.COMPANY.PAGINATION],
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

export const useSelectBoxCompany = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<CompanySelectDto[]>>({
    queryKey: [API_ENDPOINTS.COMPANY.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.COMPANY.SELECT_BOX);
      return res as SuccessResponse<CompanySelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};
