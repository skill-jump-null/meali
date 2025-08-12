import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './auth';
import { useAuthStore } from '../store/authStore';
import { API_CONFIG, createApiUrl } from '../config/api';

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
  profileImage: profile.profileImage || null,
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
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error('프로필 조회에 실패했습니다.');
  }

  return data;
};

// useProfile - 프로필 조회
export const useProfile = () => {
  const { isAuthenticated, user, status } = useAuth();
  const userId = user?.userId;

  return useQuery<ProfileResponse, Error>({
    queryKey: ['profile', userId], // 사용자 ID 포함
    queryFn: () => {
      return fetchProfileApi();
    },
    enabled: isAuthenticated && !!userId && status === 'authenticated', // 완전히 인증된 상태에서만 실행
    staleTime: 2 * 60 * 1000,
    retry: 1,
    select: (resp) => {
      const user = resp.data.user;
      return {
        ...resp,
        data: {
          user: {
            ...user,
            profileImage: user.profileImage || null, // 프로필 이미지
          },
        },
      };
    },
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
  profileImage: userInfo.profileImage || null,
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
      headers: API_CONFIG.HEADERS,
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

// 프로필 수정 요청 타입
export interface UpdateProfileRequest {
  name: string;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string;
  sex: 'M' | 'F';
  parent?: {
    name: string;
    phoneNumber: string;
    relation: string;
  };
  teacher?: {
    name: string;
    phoneNumber: string;
  };
}

// 프로필 수정 응답 타입
export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: UserProfile;
  };
}

// 프로필 수정 API 함수
export const updateProfileApi = async (
  body: UpdateProfileRequest,
): Promise<UpdateProfileResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.USER.PROFILE), {
    method: 'PUT',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || '프로필 수정에 실패했습니다.');
  }
  return data;
};

// useUpdateProfile - 프로필 수정 훅
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<UpdateProfileResponse, Error, UpdateProfileRequest>({
    mutationFn: updateProfileApi,
    onSuccess: (data) => {
      // 전역 user 상태 업데이트 (기본 정보만)
      const updatedUserInfo = {
        name: data.data.user.name,
        school: data.data.user.school,
        grade: data.data.user.grade,
        profileImage: data.data.user.profileImage,
      };
      updateUser(updatedUserInfo);

      // 프로필 캐시 갱신
      queryClient.invalidateQueries({ queryKey: ['profile'] });

      console.log('프로필 정보가 전역 상태에 업데이트되었습니다:', updatedUserInfo);
    },
  });
};

// 프로필 이미지 업로드 요청 타입
export interface UploadProfileImageRequest {
  image: File;
}

// 프로필 이미지 업로드 응답 타입
export interface UploadProfileImageResponse {
  success: boolean;
  message: string;
  data: {
    profileImage: string;
  };
}

// 프로필 이미지 업로드 API 함수
export const uploadProfileImageApi = async (file: File): Promise<UploadProfileImageResponse> => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.USER.PROFILE_IMAGE), {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const data = await response.json();
  console.log('프로필 이미지 업로드 응답:', data.profileImage);

  if (!response.ok) {
    throw new Error(data.message || '프로필 이미지 업로드에 실패했습니다.');
  }
  return data;
};

// useUploadProfileImage - 프로필 이미지 업로드 훅
export const useUploadProfileImage = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation<UploadProfileImageResponse, Error, File>({
    mutationFn: uploadProfileImageApi,
    onSuccess: async (data) => {
      // 전역 user 상태의 profileImage 업데이트
      updateUser({ profileImage: data.data.profileImage });

      // 프로필 캐시 갱신 - 서버에서 최신 프로필 정보를 다시 가져옴
      await queryClient.invalidateQueries({ queryKey: ['profile'] });

      console.log('프로필 이미지가 전역 상태에 업데이트되었습니다:', data.data.profileImage);
    },
    onError: (error) => {
      console.error('프로필 이미지 업로드 실패:', error);
    },
  });
};

// 비밀번호 변경 요청 타입
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// 비밀번호 변경 응답 타입
export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data?: any;
  errorCode?: string;
}

// 비밀번호 변경 API 함수
export const changePasswordApi = async (
  body: ChangePasswordRequest,
): Promise<ChangePasswordResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.USER.PASSWORD), {
    method: 'PATCH',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || '비밀번호 변경에 실패했습니다.');
  }
  return data;
};

// useChangePassword - 비밀번호 변경 훅
export const useChangePassword = () => {
  return useMutation<ChangePasswordResponse, Error, ChangePasswordRequest>({
    mutationFn: changePasswordApi,
  });
};
