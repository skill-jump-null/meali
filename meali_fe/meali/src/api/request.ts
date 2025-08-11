import { API_CONFIG, createApiUrl } from '@/config/api';
import { useAuthStore } from '@/store/authStore';

interface BaseApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

interface BaseApiError {
  success: false;
  errorCode?: string;
  message: string;
}

export type ApiResponse<T> = BaseApiSuccess<T> | BaseApiError;

let isRefreshing = false;
let pending401Queue: Array<() => void> = [];
const flush401Queue = () => {
  pending401Queue.forEach((r) => r());
  pending401Queue = [];
};

const attemptRefresh = async () => {
  const res = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.AUTH.REFRESH), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });
  if (!res.ok) throw new Error('refresh 실패');
  // 성공 시 서버가 새 쿠키 셋업 (응답 JSON 무시 가능)
  try {
    await res.json();
  } catch {
    /* no-op */
  }
};

interface RequestOptions extends RequestInit {
  retryOnAuthError?: boolean; // 401 시 1회 refresh 후 재시도
  rawResponse?: boolean;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { retryOnAuthError = true, rawResponse = false, headers, ...rest } = options;

  const finalHeaders: HeadersInit = {
    ...API_CONFIG.HEADERS,
    ...headers,
  };

  const doFetch = () =>
    fetch(createApiUrl(endpoint), {
      ...rest,
      headers: finalHeaders,
      credentials: 'include',
    });

  let response = await doFetch();

  if (response.status === 401 && retryOnAuthError) {
    try {
      if (!isRefreshing) {
        isRefreshing = true;
        await attemptRefresh();
        isRefreshing = false;
        flush401Queue();
      } else {
        await new Promise<void>((resolve) => pending401Queue.push(resolve));
      }
      response = await doFetch();
    } catch (e) {
      isRefreshing = false;
      flush401Queue();
      useAuthStore.getState().logout(); // 세션 만료 처리
      throw e;
    }
  }

  if (rawResponse) return response as any;

  let json: ApiResponse<T>;
  try {
    json = await response.json();
  } catch (e) {
    throw new Error('JSON 파싱 실패');
  }
  if (!response.ok || (json as BaseApiError).success === false) {
    throw new Error((json as BaseApiError).message || 'API 요청 실패');
  }
  return (json as BaseApiSuccess<T>).data;
}

export function apiGet<T = any>(endpoint: string, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, { ...options, method: 'GET' });
}

export function apiPost<T = any>(endpoint: string, body?: any, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function apiPut<T = any>(endpoint: string, body?: any, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function apiDelete<T = any>(endpoint: string, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, { ...options, method: 'DELETE' });
}
