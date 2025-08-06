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

// 검색 모달에서 사용할 간단한 사용자 데이터 타입 (UserProfile 기반)
export interface UserData {
  id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  school?: string;
  grade?: string;
  role?: 'MENTEE' | 'MENTOR' | 'ADMIN';
}

// UserProfile을 UserData로 변환하는 함수
export const convertUserProfileToUserData = (profile: UserProfile): UserData => ({
  id: profile.userId,
  name: profile.name,
  email: profile.email,
  profileImage: profile.profileImage,
  school: profile.school,
  grade: profile.grade,
  role: profile.role,
});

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
    // headers: createAuthHeaders(),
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
  const { isAuthenticated, user } = useAuth();
  const userId = user?.userId;

  return useQuery<ProfileResponse, Error>({
    queryKey: ['profile', userId], // 사용자 ID 포함
    queryFn: () => {
      return fetchProfileApi();
    },
    enabled: isAuthenticated && !!userId, // 사용자 ID가 있을 때만 실행
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

// 사용자 검색 API 요청 타입
export interface SearchUsersRequest {
  query: string; // 검색어 (이름 또는 이메일)
  type: 'name' | 'email'; // 검색 타입
  role: 'MENTOR' | 'MENTEE' | 'ALL'; // 사용자 역할
  page: number; // 페이지 번호 (1부터 시작)
  size: number; // 페이지 크기
}

// 검색 API 응답의 사용자 정보 타입 (UserProfile과 유사하지만 API 스펙에 맞게)
export interface SearchUserInfo {
  id: string;
  email: string;
  name: string;
  profileImage: string | null;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string;
  sex: 'M' | 'F';
  role: 'MENTOR' | 'MENTEE';
  parentId: string | null;
  teacherId: string | null;
}

export interface PaginationInfo {
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

// 검색 API 응답 타입
export interface SearchUsersResponse {
  success: boolean;
  message: string;
  data: {
    users: SearchUserInfo[];
    pagination: PaginationInfo;
  };
}

// 검색 API 응답을 UserData로 변환하는 함수
export const convertSearchUserInfoToUserData = (userInfo: SearchUserInfo): UserData => ({
  id: userInfo.id,
  name: userInfo.name,
  email: userInfo.email,
  profileImage: userInfo.profileImage,
  school: userInfo.school,
  grade: userInfo.grade,
  role: userInfo.role,
});

// 사용자 검색 API 함수
export const searchUsersApi = async (params: SearchUsersRequest): Promise<SearchUsersResponse> => {
  const queryParams = new URLSearchParams({
    query: params.query,
    type: params.type,
    role: params.role,
    page: params.page.toString(),
    size: params.size.toString(),
  });

  const response = await fetch(
    createApiUrl(`${API_CONFIG.ENDPOINTS.ADMIN.SEARCH_USERS}?${queryParams}`),
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // 쿠키 기반 인증 사용
    },
  );

  if (!response.ok) {
    // 응답이 실패한 경우, 응답 내용을 텍스트로 읽어 자세한 오류 정보 제공
    const errorText = await response.text();
    throw new Error(`사용자 검색 실패: ${response.status} ${response.statusText} - ${errorText}`);
  }

  // 응답의 Content-Type 확인
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.indexOf('application/json') !== -1) {
    // JSON 응답인 경우에만 JSON으로 파싱
    return response.json();
  } else {
    // JSON이 아닌 응답을 받은 경우
    const responseText = await response.text();
    throw new Error(
      `예상치 못한 응답 형식: ${contentType || 'none'} - ${responseText.substring(0, 200)}...`,
    );
  }
};

// 멘토 검색 전용 함수
export const searchMentorsApi = async (
  query: string,
  type: 'name' | 'email' = 'name',
): Promise<UserData[]> => {
  try {
    const response = await searchUsersApi({
      query,
      type,
      role: 'MENTOR',
      page: 1,
      size: 1000,
    });

    if (response.success) {
      return response.data.users.map(convertSearchUserInfoToUserData);
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('멘토 검색 중 오류:', error);
    throw error;
  }
};

// 멘티 검색 전용 함수
export const searchMenteesApi = async (
  query: string,
  type: 'name' | 'email' = 'name',
): Promise<UserData[]> => {
  try {
    const response = await searchUsersApi({
      query,
      type,
      role: 'MENTEE',
      page: 1,
      size: 1000,
    });

    if (response.success) {
      return response.data.users.map(convertSearchUserInfoToUserData);
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('멘티 검색 중 오류:', error);
    throw error;
  }
};
