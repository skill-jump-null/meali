import { API_CONFIG, createApiUrl } from '@/config/api';
import { useAuthStore } from '@/store/authStore';

// API 성공 응답 타입
interface BaseApiSuccess<T> {
  success: true; // 성공 여부
  data: T; // 실제 데이터 (제네릭 타입)
  message?: string; // 선택적 메시지
}

// API 실패 응답 타입
interface BaseApiError {
  success: false; // 실패 여부
  errorCode?: string; // 에러 코드 (선택적)
  message: string; // 에러 메시지 (필수)
}

// API 응답 통합 타입
export type ApiResponse<T> = BaseApiSuccess<T> | BaseApiError;

/**
 * 토큰 갱신 동시성 제어를 위한 전역 변수들
 * 여러 API 요청이 동시에 401을 받았을 때, 토큰 갱신을 한 번만 수행하고
 * 나머지 요청들은 대기했다가 갱신 완료 후 재시도하는 메커니즘
 */

let isRefreshing = false; // 현재 토큰 갱신 중인지 확인하는 플래그
let pending401Queue: Array<() => void> = []; // 토큰 갱신 대기 중인 요청들의 콜백 함수 배열

/**
 * 대기 중인 모든 요청들을 실행하고 큐를 비우는 함수
 * 토큰 갱신이 완료되면 호출됨
 */
const flush401Queue = () => {
  pending401Queue.forEach((resolve) => resolve()); // 모든 대기 중인 요청 실행
  pending401Queue = []; // 큐 초기화
};

// 토큰 갱신을 시도하는 함수
const attemptRefresh = async () => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.AUTH.REFRESH), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  if (!response.ok) throw new Error('refresh 실패');

  // 성공 시 서버가 새 쿠키를 자동으로 설정함
  try {
    await response.json();
  } catch {
    /* 파싱 실패 무시 - 쿠키 설정이 중요함 */
  }
};

// API 요청 옵션 인터페이스
interface RequestOptions extends RequestInit {
  retryOnAuthError?: boolean; // 401 에러 시 토큰 갱신 후 재시도 여부 (기본값: true)
  rawResponse?: boolean; // 원본 Response 객체 반환 여부 (기본값: false)
}

// 메인 API 요청 함수
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  // 옵션에서 커스텀 속성들을 분리
  const { retryOnAuthError = true, rawResponse = false, headers, ...rest } = options;

  // 기본 헤더와 사용자 제공 헤더를 병합
  const finalHeaders: HeadersInit = {
    ...API_CONFIG.HEADERS,
    ...headers, // 사용자 제공 헤더로 오버라이드
  };

  /**
   * 실제 fetch 요청을 수행하는 내부 함수
   * 토큰 갱신 후 재시도 시에도 동일한 로직을 재사용
   */
  const doFetch = () =>
    fetch(createApiUrl(endpoint), {
      ...rest, // 나머지 fetch 옵션들
      headers: finalHeaders, // 최종 헤더
      credentials: 'include', // 쿠키 포함 (인증용)
    });

  // 첫 번째 요청 시도
  let response = await doFetch();

  /**
   * 401 Unauthorized 에러 처리 및 토큰 갱신 로직
   *
   * 동작 원리:
   * 1. 401 에러 발생 시 토큰 갱신 시도
   * 2. 이미 다른 요청이 토큰 갱신 중이면 대기
   * 3. 갱신 완료 후 원본 요청 재시도
   * 4. 갱신 실패 시 로그아웃 처리
   */
  if (response.status === 401 && retryOnAuthError) {
    try {
      if (!isRefreshing) {
        // 첫 번째 401 에러 - 토큰 갱신 시작
        isRefreshing = true;
        await attemptRefresh(); // 토큰 갱신 시도
        isRefreshing = false; // 갱신 완료 플래그 해제
        flush401Queue(); // 대기 중인 모든 요청 실행
      } else {
        // 이미 토큰 갱신 중 - 대기
        await new Promise<void>((resolve) => pending401Queue.push(resolve));
      }

      // 토큰 갱신 완료 후 원본 요청 재시도
      response = await doFetch();
    } catch (refreshError) {
      // 토큰 갱신 실패 - 세션 만료 처리
      isRefreshing = false;
      flush401Queue();

      // 현재 로그인된 사용자가 있는 경우에만 로그아웃 처리
      // 이미 guest 상태이거나 로그인되지 않은 상태에서는 불필요한 로그아웃 방지
      const currentAuthState = useAuthStore.getState();
      if (currentAuthState.status === 'authenticated' && currentAuthState.user) {
        console.warn('Token refresh failed, logging out user');
        useAuthStore.getState().logout();
      }

      throw refreshError; // 에러를 상위로 전파
    }
  }

  /**
   * 응답 처리 로직
   *
   * 1. rawResponse 옵션이 true면 원본 Response 객체 반환
   * 2. 그렇지 않으면 JSON 파싱 후 데이터 추출
   */

  // 원본 Response 객체가 필요한 경우 (예: 파일 다운로드, 커스텀 헤더 확인)
  if (rawResponse) return response as any;

  // JSON 응답 파싱
  let json: ApiResponse<T>;
  try {
    json = await response.json();
  } catch (parseError) {
    throw new Error('JSON 파싱 실패');
  }

  /**
   * 에러 응답 확인
   *
   * 두 가지 에러 조건:
   * 1. HTTP 상태 코드가 에러 (4xx, 5xx)
   * 2. 응답 body의 success 필드가 false
   */
  if (!response.ok || (json as BaseApiError).success === false) {
    const errorMessage = (json as BaseApiError).message || 'API 요청 실패';
    throw new Error(errorMessage);
  }

  // 성공 응답에서 실제 데이터만 추출하여 반환
  return (json as BaseApiSuccess<T>).data;
}

/**
 * HTTP 메서드별 편의 함수들
 * apiRequest를 래핑하여 각 HTTP 메서드에 맞는 기본값을 제공
 */

/**
 * GET 요청 함수
 * 데이터 조회용
 *
 * @param endpoint - API 엔드포인트
 * @param options - 추가 요청 옵션
 * @returns Promise<T> - 응답 데이터
 */
export function apiGet<T = any>(endpoint: string, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, { ...options, method: 'GET' });
}

/**
 * POST 요청 함수
 * 데이터 생성용
 *
 * @param endpoint - API 엔드포인트
 * @param body - 요청 본문 데이터 (자동으로 JSON.stringify 됨)
 * @param options - 추가 요청 옵션
 * @returns Promise<T> - 응답 데이터
 */
export function apiPost<T = any>(endpoint: string, body?: any, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined, // 데이터가 있으면 JSON 문자열로 변환
  });
}

/**
 * PUT 요청 함수
 * 데이터 수정용 (전체 업데이트)
 *
 * @param endpoint - API 엔드포인트
 * @param body - 요청 본문 데이터
 * @param options - 추가 요청 옵션
 * @returns Promise<T> - 응답 데이터
 */
export function apiPut<T = any>(endpoint: string, body?: any, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * DELETE 요청 함수
 * 데이터 삭제용
 *
 * @param endpoint - API 엔드포인트
 * @param options - 추가 요청 옵션
 * @returns Promise<T> - 응답 데이터
 */
export function apiDelete<T = any>(endpoint: string, options: RequestOptions = {}) {
  return apiRequest<T>(endpoint, { ...options, method: 'DELETE' });
}
