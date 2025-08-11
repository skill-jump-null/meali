import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { API_CONFIG, createApiUrl, createAuthHeaders } from '../config/api';

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string;
  sex: 'M' | 'F';
  role: 'MENTOR' | 'MENTEE';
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

export interface SignupResponse {
  success: boolean;
  message: string;
  data: {
    userId: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface NoticeApiError {
  success: false;
  errorCode: string;
  message: string;
}

// 폼 데이터 타입 정의 (UI에서 사용)
export interface FormData {
  userInfo: {
    role: 'MENTOR' | 'MENTEE';
    name: string;
    phone: string;
    gender: 'M' | 'F';
    birthDate: string;
    school: string;
    grade: string;
  };
  loginInfo: {
    email: string;
    password: string;
  };
  guardianInfo?: {
    name: string;
    phone: string;
    relationship: string;
  };
  teacherInfo?: {
    name: string;
    phone: string;
  };
}

// 폼 데이터를 API 스펙으로 변환하는 함수
export const convertToApiFormat = (formData: FormData): SignupRequest => {
  const { userInfo, loginInfo, guardianInfo, teacherInfo } = formData;

  const apiData: SignupRequest = {
    email: loginInfo.email,
    password: loginInfo.password,
    name: userInfo.name,
    phoneNumber: userInfo.phone,
    school: userInfo.school,
    grade: userInfo.grade,
    birth: userInfo.birthDate,
    sex: userInfo.gender, // 이미 'M' | 'F' 타입
    role: userInfo.role, // 이미 'mentor' | 'mentee' 타입
  };

  // 멘티인 경우 보호자와 담당교사 정보 추가
  if (userInfo.role === 'MENTEE') {
    if (guardianInfo) {
      apiData.parent = {
        name: guardianInfo.name,
        phoneNumber: guardianInfo.phone,
        relation: guardianInfo.relationship,
      };
    }
    if (teacherInfo) {
      apiData.teacher = {
        name: teacherInfo.name,
        phoneNumber: teacherInfo.phone,
      };
    }
  }

  return apiData;
};

export const signupApi = async (signupData: SignupRequest): Promise<SignupResponse> => {
  try {
    const response = await axios.post<SignupResponse>(
      createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.SIGNUP),
      signupData,
      {
        headers: {
          'Content-Type': 'application/json',
          // 필요시 인증 헤더 추가:
          ...createAuthHeaders(),
        },
        withCredentials: true, // credentials: 'include'와 동일
      },
    );

    console.log('회원가입 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('회원가입 오류:', error);

    if (axios.isAxiosError(error) && error.response) {
      // 서버에서 온 에러 응답
      const errorData = error.response.data;
      throw new Error(errorData.message || '회원가입에 실패했습니다.');
    } else {
      // 네트워크 오류 등
      throw new Error('네트워크 오류가 발생했습니다.');
    }
  }
};

// 회원가입 Hook
export const useSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: signupApi,
    onSuccess: (data) => {
      console.log('회원가입 성공:', data);
    },
    onError: (error) => {
      console.error('회원가입 실패:', error);
    },
  });
};

// 관리자 방 목록 조회 관련 타입
export interface AdminRoomsParams {
  page: number;
  size: number;
  status: 'active' | 'expired' | 'all';
}

export interface AdminRoomsResponse {
  success: boolean;
  message: string;
  data: {
    rooms: Array<{
      id: string;
      title: string;
      participantCount: number;
      createdAt: string;
      expiredAt: string;
      mentor: {
        userId: string;
        email: string;
        name: string;
        profileImage: string;
        phoneNumber: string;
        school: string;
        grade: string;
        birth: string;
        sex: string;
        role: string;
        parent: {
          id: string;
          name: string;
          phoneNumber: string;
          relation: string;
        } | null;
        teacher: {
          id: string;
          name: string;
          phoneNumber: string;
        } | null;
      } | null;
      mentees: Array<{
        userId: string;
        email: string;
        name: string;
        profileImage: string;
        phoneNumber: string;
        school: string;
        grade: string;
        birth: string;
        sex: string;
        role: string;
        parent: {
          id: string;
          name: string;
          phoneNumber: string;
          relation: string;
        } | null;
        teacher: {
          id: string;
          name: string;
          phoneNumber: string;
        } | null;
      }>;
    }>;
    pagination: {
      currentPage: number;
      totalPages: number;
      totalElements: number;
      size: number;
      hasNext: boolean;
      hasPrevious: boolean;
    };
  };
  errorCode?: string;
}

// 관리자 방 목록 조회 API
export const getAdminRooms = async (params: AdminRoomsParams): Promise<AdminRoomsResponse> => {
  try {
    const response = await axios.get<AdminRoomsResponse>(
      createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.ROOMS),
      {
        params,
        headers: {
          ...createAuthHeaders(),
        },
        withCredentials: true,
      },
    );

    console.log('관리자 방 목록 조회 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('관리자 방 목록 조회 오류:', error);

    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || '방 목록 조회에 실패했습니다.');
    } else {
      throw new Error('네트워크 오류가 발생했습니다.');
    }
  }
};

// 관리자 방 목록 조회 Hook
export const useAdminRooms = (params: AdminRoomsParams) => {
  return useQuery({
    queryKey: ['adminRooms', params],
    queryFn: () => getAdminRooms(params),
    staleTime: 5 * 60 * 1000, // 5분
    retry: 3,
  });
};

// 관리자 사용자 검색 관련 타입
export interface AdminUsersParams {
  query?: string;
  type?: 'name' | 'email';
  role: 'MENTOR' | 'MENTEE' | 'ALL';
  page: number;
  size: number;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  data: {
    users: Array<{
      userId: string;
      email: string;
      name: string;
      profileImage: string;
      phoneNumber: string;
      school: string;
      grade: string;
      birth: string;
      sex: string;
      role: string;
      parent: {
        id: string;
        name: string;
        phoneNumber: string;
        relation: string;
      } | null;
      teacher: {
        id: string;
        name: string;
        phoneNumber: string;
      } | null;
    }>;
    pagination: {
      currentPage: number;
      totalPages: number;
      totalElements: number;
      size: number;
      hasNext: boolean;
      hasPrevious: boolean;
    };
  };
  errorCode?: string;
}

// 관리자 사용자 검색 API
export const getAdminUsers = async (params: AdminUsersParams): Promise<AdminUsersResponse> => {
  try {
    const queryParams = {
      role: params.role,
      page: params.page.toString(),
      size: params.size.toString(),
      ...(params.query && { query: params.query }),
      ...(params.type && { type: params.type }),
    };

    const response = await axios.get<AdminUsersResponse>(
      createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.SEARCH_USERS),
      {
        params: queryParams,
        headers: {
          ...createAuthHeaders(),
        },
        withCredentials: true,
      },
    );

    console.log('관리자 사용자 검색 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('관리자 사용자 검색 오류:', error);

    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || '사용자 검색에 실패했습니다.');
    } else {
      throw new Error('네트워크 오류가 발생했습니다.');
    }
  }
};

// 관리자 사용자 검색 Hook
export const useAdminUsers = (params: AdminUsersParams) => {
  return useQuery({
    queryKey: ['adminUsers', params],
    queryFn: () => getAdminUsers(params),
    staleTime: 5 * 60 * 1000, // 5분
    retry: 3,
  });
};

// CSV 업로드 관련 타입 정의
export interface CsvUploadResponse {
  success: boolean;
  message: string;
  data: {
    totalRows: number;
    successCount: number;
    failureCount: number;
    createdUsers: Array<{
      userId: string;
      email: string;
      name: string;
      role: string;
      phoneNumber: string;
      school: string;
      grade: string;
    }>;
    failedRows: Array<{
      rowNumber: number;
      email: string;
      reason: string;
    }>;
    message: string;
  };
}

// CSV 파일 업로드 함수
export const uploadCsvSignup = async (
  file: File,
  role: string = 'ADMIN',
): Promise<CsvUploadResponse> => {
  try {
    const formData = new FormData();
    formData.append('csvFile', file);
    formData.append('role', role);

    const response = await axios.post<CsvUploadResponse>(
      createApiUrl('/api/admin/users/csv-signup'),
      formData,
      {
        headers: {
          ...createAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      },
    );

    console.log('CSV 업로드 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('CSV 업로드 오류:', error);

    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.message || 'CSV 업로드에 실패했습니다.');
    } else {
      throw new Error('네트워크 오류가 발생했습니다.');
    }
  }
};

// CSV 업로드 Hook
export const useCsvUpload = () => {
  return useMutation({
    mutationFn: ({ file, role }: { file: File; role?: string }) =>
      uploadCsvSignup(file, role || 'ADMIN'),
    onSuccess: (data) => {
      console.log('CSV 업로드 성공:', data);
    },
    onError: (error) => {
      console.error('CSV 업로드 실패:', error);
    },
  });
};

// 방 삭제 관련 타입 정의
export interface DeleteRoomResponse {
  success: boolean;
  message: string;
  data: null;
  errorCode: string;
}

// 방 삭제 API 함수
export const deleteRoomApi = async (roomId: string): Promise<DeleteRoomResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.DELETE_ROOM(roomId)), {
    method: 'DELETE',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    const error: NoticeApiError = data;
    throw new Error(error.message || '방 삭제에 실패했습니다.');
  }

  return data;
};

export const useDeleteRoom = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteRoomResponse, Error, string>({
    mutationFn: (roomId) => deleteRoomApi(roomId),
    onSuccess: (data, roomId) => {
      console.log('방 삭제 성공:', data);

      // 관리자 방 목록 쿼리를 무효화하여 UI 새로고침
      queryClient.invalidateQueries({
        queryKey: ['adminRooms'],
        exact: false, // 모든 adminRooms 쿼리 무효화 (다양한 params 포함)
      });

      // 또는 더 구체적으로 캐시에서 직접 제거할 수도 있습니다
      // queryClient.removeQueries({ queryKey: ['adminRooms'] });
    },
    onError: (error) => {
      console.error('방 삭제 실패:', error);
    },
  });
};
