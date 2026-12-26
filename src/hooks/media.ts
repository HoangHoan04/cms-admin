import type {
  CreateMediaDto,
  FilterMediaDto,
  ImportYoutubeDto,
  MediaDto,
  MediaSelectDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  ToggleMediaStatusDto,
  UpdateMediaDto,
  YoutubeVideoInfoDto,
} from "@/dto";
import { API_ENDPOINTS, rootApiService } from "@/services";

import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const usePaginationMedia = (params: PaginationDto<FilterMediaDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<MediaDto>>({
    queryKey: [API_ENDPOINTS.MEDIA.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.MEDIA.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const useMediaDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: MediaDto }>({
    queryKey: [API_ENDPOINTS.MEDIA.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.MEDIA.FIND_BY_ID, {
        id,
      });
      return res as { data: MediaDto };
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

export const useCreateMedia = (options?: { silent?: boolean }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onCreateMedia, isPending: isLoading } = useMutation({
    mutationFn: (data: CreateMediaDto) =>
      rootApiService.post(API_ENDPOINTS.MEDIA.CREATE, data) as Promise<SuccessResponse<MediaDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.MEDIA.PAGINATION],
      });
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.MEDIA.SELECT_BOX] });
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Tạo media thành công",
          title: "Thành công",
          timeout: 3000,
        });
      }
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

  return { onCreateMedia, isLoading };
};

export const useUpdateMedia = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdateMedia, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdateMediaDto) =>
      rootApiService.post(API_ENDPOINTS.MEDIA.UPDATE, data) as Promise<SuccessResponse<MediaDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.MEDIA.PAGINATION],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật media thành công",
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

  return { onUpdateMedia, isLoading };
};

export const useToggleMediaStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: ToggleMediaStatusDto) =>
      rootApiService.post(API_ENDPOINTS.MEDIA.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.MEDIA.PAGINATION],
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

export const useSelectBoxMedia = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<MediaSelectDto[]>>({
    queryKey: [API_ENDPOINTS.MEDIA.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.MEDIA.SELECT_BOX);
      return res as SuccessResponse<MediaSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useImportYoutube = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onImportYoutube, isPending: isLoading } = useMutation({
    mutationFn: (data: ImportYoutubeDto) =>
      rootApiService.post(
        API_ENDPOINTS.MEDIA.IMPORT_YOUTUBE,
        data,
        undefined,
        5 * 60_000, // 5 minutes timeout for downloading and uploading heavy video
      ) as Promise<SuccessResponse<MediaDto>>,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.MEDIA.PAGINATION],
      });
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.MEDIA.SELECT_BOX] });
      showToast({
        type: "success",
        message: res.message || "Tải video từ YouTube thành công",
        title: "Thành công",
        timeout: 3000,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Lỗi khi tải video từ YouTube",
        title: "Lỗi",
        timeout: 4000,
      });
    },
  });

  return { onImportYoutube, isLoading };
};

export const useGetYoutubeInfo = () => {
  const { showToast } = useToast();

  const { mutateAsync: onGetYoutubeInfo, isPending: isLoading } = useMutation({
    mutationFn: (url: string) =>
      rootApiService.post(
        API_ENDPOINTS.MEDIA.YOUTUBE_INFO,
        { url },
        undefined,
        60_000, // 60s timeout
      ) as Promise<SuccessResponse<YoutubeVideoInfoDto>>,
    onError: (error: Error) => {
      showToast({
        type: "error",
        message: error?.message || "Không thể lấy thông tin video YouTube",
        title: "Lỗi",
        timeout: 3000,
      });
    },
  });

  return { onGetYoutubeInfo, isLoading };
};
