import { API_CONFIG, createApiUrl, createAuthHeaders } from '../config/api';

// API 요청 타입 정의
export interface SearchUsersRequest {
  query: string; // 검색어 (이름 또는 이메일)
  type: 'name' | 'email'; // 검색 타입
  role: 'MENTOR' | 'MENTEE' | 'ALL'; // 사용자 역할
  page: number; // 페이지 번호 (1부터 시작)
  size: number; // 페이지 크기
}

// API 응답 타입 정의
export interface UserInfo {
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

export interface SearchUsersResponse {
  success: boolean;
  message: string;
  data: {
    users: UserInfo[];
    pagination: PaginationInfo;
  };
}

// 컴포넌트에서 사용할 간단한 사용자 타입
export interface UserData {
  id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  school?: string;
  grade?: string;
}

// API 응답을 컴포넌트용 타입으로 변환하는 함수
export const convertUserInfoToUserData = (userInfo: UserInfo): UserData => ({
  id: userInfo.id,
  name: userInfo.name,
  email: userInfo.email,
  profileImage: userInfo.profileImage,
  school: userInfo.school,
  grade: userInfo.grade,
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

  const response = await fetch(createApiUrl(`/admin/users/search?${queryParams}`), {
    method: 'GET',
    headers: createAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(`사용자 검색 실패: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

// 멘토 검색 전용 함수
export const searchMentorsApi = async (query: string, type: 'name'): Promise<UserData[]> => {
  try {
    const response = await searchUsersApi({
      query,
      type,
      role: 'MENTOR',
      page: 1,
      size: 1000,
    });

    if (response.success) {
      return response.data.users.map(convertUserInfoToUserData);
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('멘토 검색 중 오류:', error);
    throw error;
  }
};

// 멘티 검색 전용 함수
export const searchMenteesApi = async (query: string, type: 'name'): Promise<UserData[]> => {
  try {
    const response = await searchUsersApi({
      query,
      type,
      role: 'MENTEE',
      page: 1,
      size: 1000,
    });

    if (response.success) {
      return response.data.users.map(convertUserInfoToUserData);
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('멘티 검색 중 오류:', error);
    throw error;
  }
};
