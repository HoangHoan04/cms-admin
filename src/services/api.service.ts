import { EHttpHeaders } from "@/common/constants";
import { deviceIdCache, tokenCache } from "@/utils";
import { API_ENDPOINTS, API_ROUTES } from "./endpoint";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
interface RequestOptions {
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

const handleTimeout = (timeout: number) =>
  new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Tải quá lâu, hãy thử lại")), timeout),
  );

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

const tryRefreshToken = async (): Promise<boolean> => {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = tokenCache.getRefreshToken();
  if (!refreshToken) return false;

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) return false;

      const data = await res.json();
      tokenCache.setAuthData(data.accessToken, data.refreshToken, tokenCache.getUser());
      return true;
    } catch {
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

let isHandlingUnauthorized = false;

const handleUnauthorized = async () => {
  if (isHandlingUnauthorized) return;
  isHandlingUnauthorized = true;

  try {
    const token = tokenCache.getAccessToken();
    await fetch(`${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.LOGOUT}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [EHttpHeaders.AUTHORIZATION]: `Bearer ${token}`,
      },
    });
  } catch {
    console.warn("Đăng xuất không thành công, có thể do mạng hoặc token đã hết hạn");
  } finally {
    isHandlingUnauthorized = false;
    tokenCache.clear();
    window.location.href = "/login";
  }
};

const executeFetch = async <T>(
  url: string,
  method: HttpMethod,
  options: RequestOptions,
): Promise<T> => {
  const { headers = {}, body, timeout = API_ROUTES.TIMEOUT } = options;

  const token = tokenCache.getAccessToken();
  const authHeaders: Record<string, string> = {};

  if (token) {
    authHeaders[EHttpHeaders.AUTHORIZATION] = `Bearer ${token}`;
  }

  const deviceId = deviceIdCache.get();
  if (deviceId) {
    authHeaders[EHttpHeaders.TOKEN_ID] = deviceId;
  }

  const isFormData = body instanceof FormData;
  const requestHeaders: Record<string, string> = {
    ...authHeaders,
    ...headers,
  };

  if (!isFormData) {
    Object.assign(requestHeaders, API_ROUTES.HEADERS);
  }

  const fetchPromise = fetch(`${API_ROUTES.BASE_URL}${url}`, {
    method,
    headers: requestHeaders,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  }).then(async (res) => {
    if (!res.ok) {
      const errorBody = await res.json().catch(async () => {
        const text = await res.text();
        return { message: text || res.statusText };
      });
      const error = new Error(errorBody?.message || res.statusText);
      (error as any).status = res.status;
      throw error;
    }

    return res.json() as Promise<T>;
  });

  return Promise.race([fetchPromise, handleTimeout(timeout)]);
};

const request = async <T>(
  url: string,
  method: HttpMethod,
  options: RequestOptions = {},
): Promise<T> => {
  try {
    return await executeFetch<T>(url, method, options);
  } catch (error: any) {
    if (
      error?.status === 401 &&
      url !== API_ENDPOINTS.AUTH.LOGIN &&
      url !== API_ENDPOINTS.AUTH.REFRESH_TOKEN
    ) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        return executeFetch<T>(url, method, options);
      }
      handleUnauthorized();
    }
    throw error;
  }
};

const rootApiService = {
  get: <T>(url: string, headers?: Record<string, string>, timeout?: number) =>
    request<T>(url, "GET", { headers, timeout }),
  post: <T>(url: string, body?: any, headers?: Record<string, string>, timeout?: number) =>
    request<T>(url, "POST", { body, headers, timeout }),
  put: <T>(url: string, body?: any, headers?: Record<string, string>, timeout?: number) =>
    request<T>(url, "PUT", { body, headers, timeout }),
  patch: <T>(url: string, body?: any, headers?: Record<string, string>, timeout?: number) =>
    request<T>(url, "PATCH", { body, headers, timeout }),
  delete: <T>(url: string, headers?: Record<string, string>, timeout?: number) =>
    request<T>(url, "DELETE", { headers, timeout }),
  postWithProgress: <T>(
    url: string,
    body: FormData,
    onProgress?: (percent: number) => void,
    timeout = 10 * 60_000,
  ) =>
    new Promise<T>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_ROUTES.BASE_URL}${url}`);
      const token = tokenCache.getAccessToken();
      if (token) xhr.setRequestHeader(EHttpHeaders.AUTHORIZATION, `Bearer ${token}`);
      const deviceId = deviceIdCache.get();
      if (deviceId) xhr.setRequestHeader(EHttpHeaders.TOKEN_ID, deviceId);
      xhr.timeout = timeout;
      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable || !onProgress) return;
        onProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText) as T);
          } catch (err) {
            reject(err);
          }
          return;
        }
        // Máy chủ trả câu báo lỗi trong thân JSON, lỗi 5xx thì chỉ là chi tiết kỹ thuật
        let message = "Máy chủ chưa nhận được tệp, hãy thử lại";
        if (xhr.status < 500) {
          try {
            message = JSON.parse(xhr.responseText).message || message;
          } catch {
            // Giữ câu mặc định khi thân trả về không phải JSON
          }
        }
        const error = new Error(message);
        (error as any).status = xhr.status;
        reject(error);
      };
      xhr.onerror = () => reject(new Error("Mất kết nối mạng, hãy thử lại"));
      xhr.ontimeout = () => reject(new Error("Request timed out"));
      xhr.send(body);
    }),
};

export { rootApiService };
