import type {
  LoginReq,
  RefreshTokenReq,
  RefreshTokenResponseDto,
  UserInfoResponseDto,
  UserLogInResponseDto,
} from "@/dto/auth.dto";
import type {
  FilterSessionDto,
  LockDeviceReq,
  LoginSessionDto,
  PageResponse,
  PaginationDto,
  SuccessResponse,
  UnlockDeviceReq,
  VerifySessionManagerPasswordReq,
  VerifySessionManagerPasswordRes,
} from "@/dto";
import { EHttpHeaders } from "@/common/constants";
import { deviceIdCache, sessionManagerCache } from "@/utils";
import { rootApiService } from "./api.service";
import { API_ENDPOINTS, API_ROUTES } from "./endpoint";

const fetchDeviceId = async (): Promise<string> => {
  try {
    const res = await fetch(`${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.GET_TOKEN_ID}`);
    if (!res.ok) {
      throw new Error("Không thể lấy mã thiết bị");
    }

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await res.json();
      if (typeof data === "string") return data;
      if (data?.tokenId) return String(data.tokenId);
    }

    const text = (await res.text()).trim().replace(/^"|"$/g, "");
    if (text) return text;
  } catch {
    //! fallback below
  }

  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  throw new Error("Không thể lấy mã thiết bị");
};

const sessionManagerHeaders = () => {
  const token = sessionManagerCache.get();
  return token ? { [EHttpHeaders.SESSION_MANAGER_TOKEN]: token } : undefined;
};

export const authService = {
  login: async (data: LoginReq): Promise<UserLogInResponseDto> => {
    const tokenId = await deviceIdCache.getOrCreate(fetchDeviceId);
    const response = await rootApiService.post<UserLogInResponseDto>(
      API_ENDPOINTS.AUTH.LOGIN,
      data,
      { [EHttpHeaders.TOKEN_ID]: tokenId },
    );
    if (response.tokenId) {
      deviceIdCache.set(response.tokenId);
    }
    return response;
  },

  refreshToken: async (data: RefreshTokenReq): Promise<RefreshTokenResponseDto> => {
    const response = await rootApiService.post<RefreshTokenResponseDto>(
      API_ENDPOINTS.AUTH.REFRESH_TOKEN,
      data,
    );
    return response;
  },

  getUserInfo: async (): Promise<UserInfoResponseDto> => {
    const response = await rootApiService.post<UserInfoResponseDto>(API_ENDPOINTS.AUTH.ME);
    return response;
  },

  logout: async (): Promise<{ message: string }> => {
    const response = await rootApiService.post<{ message: string }>(API_ENDPOINTS.AUTH.LOGOUT);
    return response;
  },

  changePassword: async (data: Record<string, any>): Promise<{ message: string }> => {
    const response = await rootApiService.post<{ message: string }>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      data,
    );
    return response;
  },

  verifySessionManagerPassword: async (
    data: VerifySessionManagerPasswordReq,
  ): Promise<VerifySessionManagerPasswordRes> => {
    const response = await rootApiService.post<VerifySessionManagerPasswordRes>(
      API_ENDPOINTS.AUTH.SESSION_MANAGER.VERIFY_PASSWORD,
      data,
    );
    sessionManagerCache.set(response.accessToken);
    return response;
  },

  paginationSessions: async (
    params: PaginationDto<FilterSessionDto>,
  ): Promise<PageResponse<LoginSessionDto>> => {
    const response = await rootApiService.post<PageResponse<LoginSessionDto>>(
      API_ENDPOINTS.AUTH.SESSION_MANAGER.PAGINATION,
      params,
      sessionManagerHeaders(),
    );
    return response;
  },

  revokeSession: async (id: string): Promise<SuccessResponse> => {
    const response = await rootApiService.post<SuccessResponse>(
      API_ENDPOINTS.AUTH.SESSION_MANAGER.REVOKE,
      { id },
      sessionManagerHeaders(),
    );
    return response;
  },

  lockDevice: async (data: LockDeviceReq): Promise<SuccessResponse> => {
    const response = await rootApiService.post<SuccessResponse>(
      API_ENDPOINTS.AUTH.SESSION_MANAGER.LOCK_DEVICE,
      data,
      sessionManagerHeaders(),
    );
    return response;
  },

  unlockDevice: async (data: UnlockDeviceReq): Promise<SuccessResponse> => {
    const response = await rootApiService.post<SuccessResponse>(
      API_ENDPOINTS.AUTH.SESSION_MANAGER.UNLOCK_DEVICE,
      data,
      sessionManagerHeaders(),
    );
    return response;
  },

  cleanTokens: async (): Promise<SuccessResponse<{ affected: number }>> => {
    const response = await rootApiService.post<SuccessResponse<{ affected: number }>>(
      API_ENDPOINTS.AUTH.CLEAN_TOKENS,
      {},
      sessionManagerHeaders(),
    );
    return response;
  },
};
