import type {
  AddPlaylistItemDto,
  CreatePlaylistDto,
  CreatePlaylistTargetDto,
  FilterPlaylistDto,
  ListPlaylistItemsDto,
  ListPlaylistTargetsDto,
  PageResponse,
  PaginationDto,
  PlaylistDto,
  PlaylistItemDto,
  PlaylistSelectDto,
  PlaylistTargetDto,
  RejectPlaylistDto,
  ReorderPlaylistItemsDto,
  SuccessResponse,
  TogglePlaylistStatusDto,
  TogglePlaylistTargetStatusDto,
  UpdatePlaylistDto,
  UpdatePlaylistItemDto,
  UpdatePlaylistTargetDto,
} from "@/dto";

import { useRouter } from "@/routes/hooks/use-router";
import { API_ENDPOINTS, rootApiService } from "@/services";
import { useToast } from "@/store/toastStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type HookOptions = {
  silent?: boolean;
};

function invalidatePlaylistDetail(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({
    queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
  });
}

function invalidatePlaylistItems(queryClient: ReturnType<typeof useQueryClient>) {
  invalidatePlaylistDetail(queryClient);
  queryClient.invalidateQueries({
    queryKey: [API_ENDPOINTS.PLAYLIST_ITEM.LIST],
  });
}

export const usePaginationPlaylist = (params: PaginationDto<FilterPlaylistDto>) => {
  const { data, isLoading, refetch, error } = useQuery<PageResponse<PlaylistDto>>({
    queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION, params],
    placeholderData: keepPreviousData,
    queryFn: () => rootApiService.post(API_ENDPOINTS.PLAYLIST.PAGINATION, params),
  });

  return {
    data: data?.data || [],
    total: data?.total || 0,
    isLoading,
    refetch,
    error,
  };
};

export const usePlaylistDetail = (id: string | undefined | null) => {
  const { data, isLoading, refetch, error } = useQuery<{ data: PlaylistDto }>({
    queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID, id],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.PLAYLIST.FIND_BY_ID, {
        id,
      });
      return res as { data: PlaylistDto };
    },
    enabled: !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useCreatePlaylist = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onCreatePlaylist, isPending: isLoading } = useMutation({
    mutationFn: (data: CreatePlaylistDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.CREATE, data) as Promise<
        SuccessResponse<PlaylistDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Tạo playlist thành công",
          title: "Thành công",
          timeout: 3000,
        });
        router.back();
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

  return { onCreatePlaylist, isLoading };
};

export const useUpdatePlaylist = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const router = useRouter();

  const { mutateAsync: onUpdatePlaylist, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdatePlaylistDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.UPDATE, data) as Promise<
        SuccessResponse<PlaylistDto>
      >,

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      invalidatePlaylistDetail(queryClient);
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Cập nhật playlist thành công",
          title: "Thành công",
          timeout: 3000,
        });
        router.back();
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

  return { onUpdatePlaylist, isLoading };
};

export const useTogglePlaylistStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: TogglePlaylistStatusDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.TOGGLE_STATUS, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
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

export const useSubmitPlaylistApproval = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onSubmit, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.SUBMIT_APPROVAL, {
        id,
      }) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Đã gửi duyệt",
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

  return { onSubmit, isLoading };
};

export const useApprovePlaylist = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onApprove, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.APPROVE, {
        id,
      }) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Phê duyệt thành công",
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

  return { onApprove, isLoading };
};

export const useRejectPlaylist = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onReject, isPending: isLoading } = useMutation({
    mutationFn: (data: RejectPlaylistDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST.REJECT, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.PAGINATION],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Đã từ chối playlist",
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

  return { onReject, isLoading };
};

export const useAddPlaylistItem = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onAddItem, isPending: isLoading } = useMutation({
    mutationFn: (data: AddPlaylistItemDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_ITEM.ADD, data) as Promise<
        SuccessResponse<PlaylistItemDto>
      >,

    onSuccess: (res: SuccessResponse) => {
      invalidatePlaylistItems(queryClient);
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Thêm media vào playlist thành công",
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

  return { onAddItem, isLoading };
};

export const useUpdatePlaylistItem = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdateItem, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdatePlaylistItemDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_ITEM.UPDATE, data) as Promise<
        SuccessResponse<PlaylistItemDto>
      >,

    onSuccess: (res: SuccessResponse) => {
      invalidatePlaylistItems(queryClient);
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Cập nhật item thành công",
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

  return { onUpdateItem, isLoading };
};

export const useRemovePlaylistItem = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onRemoveItem, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_ITEM.REMOVE, {
        id,
      }) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      invalidatePlaylistItems(queryClient);
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Xóa item thành công",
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

  return { onRemoveItem, isLoading };
};

export const useReorderPlaylistItems = (options?: HookOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onReorder, isPending: isLoading } = useMutation({
    mutationFn: (data: ReorderPlaylistItemsDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_ITEM.REORDER, data) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      invalidatePlaylistItems(queryClient);
      if (!options?.silent) {
        showToast({
          type: "success",
          message: res.message || "Cập nhật thứ tự thành công",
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

  return { onReorder, isLoading };
};

export const useCreatePlaylistTarget = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onCreateTarget, isPending: isLoading } = useMutation({
    mutationFn: (data: CreatePlaylistTargetDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_TARGET.CREATE, data) as Promise<
        SuccessResponse<PlaylistTargetDto>
      >,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Tạo lịch phát thành công",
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

  return { onCreateTarget, isLoading };
};

export const useUpdatePlaylistTarget = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onUpdateTarget, isPending: isLoading } = useMutation({
    mutationFn: (data: UpdatePlaylistTargetDto) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_TARGET.UPDATE, data) as Promise<
        SuccessResponse<PlaylistTargetDto>
      >,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật lịch phát thành công",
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

  return { onUpdateTarget, isLoading };
};

export const useDeletePlaylistTarget = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onDeleteTarget, isPending: isLoading } = useMutation({
    mutationFn: (id: string) =>
      rootApiService.post(API_ENDPOINTS.PLAYLIST_TARGET.DELETE, {
        id,
      }) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST.FIND_BY_ID],
      });
      showToast({
        type: "success",
        message: res.message || "Xóa lịch phát thành công",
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

  return { onDeleteTarget, isLoading };
};

export const useListPlaylistTargets = (
  params: string | ListPlaylistTargetsDto | undefined | null,
) => {
  const queryParams = typeof params === "string" ? { playlistId: params } : params;
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<PlaylistTargetDto[]>>({
    queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST, queryParams],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.PLAYLIST_TARGET.LIST, queryParams);
      return res as SuccessResponse<PlaylistTargetDto[]>;
    },
    enabled:
      !!queryParams &&
      ((!!queryParams.playlistId &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          queryParams.playlistId,
        )) ||
        (!!queryParams.deviceId &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            queryParams.deviceId,
          )) ||
        (!!queryParams.branchId &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            queryParams.branchId,
          )) ||
        (!!queryParams.deviceGroupId &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            queryParams.deviceGroupId,
          ))),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useSelectBoxPlaylist = () => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<PlaylistSelectDto[]>>({
    queryKey: [API_ENDPOINTS.PLAYLIST.SELECT_BOX],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.PLAYLIST.SELECT_BOX, {});
      return res as SuccessResponse<PlaylistSelectDto[]>;
    },
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useListPlaylistItems = (params: ListPlaylistItemsDto | null | undefined) => {
  const { data, isLoading, refetch, error } = useQuery<SuccessResponse<PlaylistItemDto[]>>({
    queryKey: [API_ENDPOINTS.PLAYLIST_ITEM.LIST, params],
    queryFn: async () => {
      const res = await rootApiService.post(API_ENDPOINTS.PLAYLIST_ITEM.LIST, params);
      return res as SuccessResponse<PlaylistItemDto[]>;
    },
    enabled:
      !!params?.playlistId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.playlistId),
  });

  return {
    data: data?.data,
    isLoading,
    refetch,
    error,
  };
};

export const useTogglePlaylistTargetStatus = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { mutateAsync: onToggleTargetStatus, isPending: isLoading } = useMutation({
    mutationFn: (data: TogglePlaylistTargetStatusDto) =>
      rootApiService.post(
        API_ENDPOINTS.PLAYLIST_TARGET.TOGGLE_STATUS,
        data,
      ) as Promise<SuccessResponse>,

    onSuccess: (res: SuccessResponse) => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.PLAYLIST_TARGET.LIST],
      });
      showToast({
        type: "success",
        message: res.message || "Cập nhật trạng thái thành công",
        title: "Thành công",
        timeout: 3000,
      });
    },
  });

  return { onToggleTargetStatus, isLoading };
};
