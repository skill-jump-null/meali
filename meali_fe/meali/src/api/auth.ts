import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';
import { useAuthStore } from '../store/authStore';
import { useAppNavigate } from '../router/hooks';

// 로그인 요청 데이터 타입
export interface LoginRequest {
  email: string;
  password: string;
}
// 사용자 정보 타입
export interface User {
  userId: string;
  name: string;
  profileImage: string | null;
  school: string;
  grade: string;
  role: 'MENTEE' | 'MENTOR' | 'ADMIN';
}

// 로그인 응답 타입
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}
// API 에러 타입
export interface ApiError {
  success: false;
  errorCode: string;
  message: string;
}

// 로그인 API 함수
export const loginApi = async (loginData: LoginRequest): Promise<LoginResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGIN), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify(loginData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '로그인에 실패했습니다.');
  }

  return data;
};

// 로그아웃 API 함수
export const logoutApi = async (): Promise<void> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGOUT), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('로그아웃에 실패했습니다.');
  }
};

// useLogin
export const useLogin = () => {
  const login = useAuthStore((state) => state.login);

  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: loginApi,
    onSuccess: (data) => {
      login(data.data.user);
    },
    onError: (error) => {
      console.error('로그인 실패:', error);
    },
  });
};

// useLogout
export const useLogout = () => {
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();
  const navigate = useAppNavigate();

  const handleLogout = async () => {
    console.log('🚪 로그아웃 시작');

    try {
      // 1. 서버에 로그아웃 요청으로 쿠키 삭제
      await logoutApi();
      console.log('✅ 서버 로그아웃 완료');
    } catch (error) {
      console.warn('⚠️ 서버 로그아웃 실패:', error);
      // 서버 로그아웃 실패해도 클라이언트 상태는 정리
    }

    // 2. Zustand store 초기화
    logout();

    // 3. React Query 캐시 초기화
    queryClient.clear();

    // 4. 홈으로 이동
    navigate.goHome({ replace: true });

    console.log('✅ 로그아웃 완료');
  };

  return { mutate: handleLogout };
};

// useAuth - 인증 상태
export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const status = useAuthStore((state) => state.status);

  return {
    user,
    isAuthenticated,
    status,
  };
};
