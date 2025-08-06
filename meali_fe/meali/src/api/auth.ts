import { useMutation } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';
import { useAuthStore } from '../store/authStore';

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
    accessToken: string;
    refreshToken: string;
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
      // Zustand 스토어에 사용자 정보와 토큰 저장
      login(data.data.user, data.data.accessToken);
    },
    onError: (error) => {
      console.error('로그인 실패:', error);
    },
  });
};

// useLogout
export const useLogout = () => {
  const logout = useAuthStore((state) => state.logout);

  return useMutation<void, Error, void>({
    mutationFn: logoutApi,
    onSuccess: () => {
      // 서버 로그아웃 성공 후 로컬 상태 클리어
      logout();
    },
    onError: (error) => {
      console.error('로그아웃 실패:', error);
      // 서버 로그아웃 실패해도 로컬 상태는 클리어
      logout();
    },
  });
};

// useAuth - 인증 상태
export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return {
    user,
    accessToken,
    isAuthenticated,
  };
};
