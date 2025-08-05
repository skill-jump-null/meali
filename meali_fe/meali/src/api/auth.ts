import { useMutation } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  userId: string;
  name: string;
  profileImage: string | null;
  school: string;
  grade: string;
  role: 'mentee' | 'mentor' | 'admin';
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
}

export interface ApiError {
  success: false;
  errorCode: string;
  message: string;
}

export const loginApi = async (loginData: LoginRequest): Promise<LoginResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGIN), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    body: JSON.stringify(loginData),
  });

  const data = await response.json();
  console.log('로그인 응답:', data);

  if (!response.ok) {
    throw new Error(data.message || '로그인에 실패했습니다.');
  }

  return data;
};

// 로그인 Hook
export const useLogin = () => {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: loginApi,
    onSuccess: (data) => {
      sessionStorage.setItem('accessToken', data.data.accessToken);
      sessionStorage.setItem('refreshToken', data.data.refreshToken);
      sessionStorage.setItem('user', JSON.stringify(data.data.user));
    },
    onError: (error) => {
      console.error('로그인 실패:', error);
    },
  });
};
