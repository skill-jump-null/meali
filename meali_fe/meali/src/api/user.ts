import { useQuery } from '@tanstack/react-query';
import { useAuth } from './auth';
import { API_CONFIG, createApiUrl, createAuthHeaders } from '../config/api';

// 유저 상세 프로필 조회 타입
export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  profileImage: string | null;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string;
  sex: 'M' | 'F';
  role: 'MENTEE' | 'MENTOR' | 'ADMIN';
  parent?: Parent;
  teacher?: Teacher;
}

export interface Parent {
  parentId: string;
  name: string;
  phoneNumber: string;
  relation: string;
} // 부모 정보 타입

export interface Teacher {
  teacherId: string;
  name: string;
  phoneNumber: string;
} // 선생님 정보 타입

// API 응답 타입
export interface ProfileResponse {
  success: boolean;
  data: {
    user: UserProfile;
  };
}

// 현재 사용자 프로필 조회 API 함수
export const fetchProfileApi = async (): Promise<ProfileResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.USER.PROFILE), {
    method: 'GET',
    headers: createAuthHeaders(),
    credentials: 'include',
  });

  const data = await response.json();

  // 응답이 성공적이지 않으면 에러 처리
  if (!response.ok) {
    throw new Error('프로필 조회에 실패했습니다.');
  }

  return data;
};

// useProfile - 프로필 조회
export const useProfile = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<ProfileResponse, Error>({
    queryKey: ['profile'],
    queryFn: fetchProfileApi,
    enabled: isAuthenticated, // 인증된 사용자만 조회
    staleTime: 5 * 60 * 1000, // 5분간 fresh 상태 유지
    retry: 1,
  });
};
