import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';

// 사용자 다중 삭제 관련 타입
export interface DeleteUsersResponse {
  success: boolean;
  message: string;
  data: null;
  errorCode?: string;
}

// 사용자 다중 삭제 API
export const deleteUsersApi = async (userIds: string[]): Promise<DeleteUsersResponse> => {
  const res = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.DELETE_USERS), {
    method: 'DELETE',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify({ userIds }),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : { success: true, message: 'OK', data: null };
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
};

// 사용자 다중 삭제 Hook
export const useDeleteUsers = () => {
  const queryClient = useQueryClient();
  return useMutation<DeleteUsersResponse, Error, string[]>({
    mutationFn: deleteUsersApi,
    onSuccess: (data, userIds) => {
      // 사용자 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['adminUsers'], refetchType: 'active' });
      queryClient.invalidateQueries({ queryKey: ['infiniteAdminUsers'], refetchType: 'active' });
    },
    onError: (err) => {
      console.error('❌ 사용자 삭제 실패:', err);
    },
  });
};

// Fetch 유틸리티 함수
const apiRequest = async <T>(
  endpoint: string,
  options: {
    method?: string;
    body?: any;
    headers?: Record<string, string>;
  } = {},
): Promise<T> => {
  const { method = 'GET', body, headers = {} } = options;

  const config: RequestInit = {
    method,
    headers: {
      ...API_CONFIG.HEADERS,
      ...headers,
    },
    credentials: 'include',
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(createApiUrl(endpoint), config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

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
    const response = await apiRequest<SignupResponse>(API_CONFIG.ENDPOINTS.ADMIN.SIGNUP, {
      method: 'POST',
      body: signupData,
    });

    console.log('회원가입 응답:', response);
    return response;
  } catch (error) {
    console.error('회원가입 오류:', error);
    throw error;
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
      page: number; // 현재 페이지 (0부터 시작)
      totalPages: number; // 총 페이지 수
      total: number; // 총 요소 수
      size: number; // 페이지 크기
    };
  };
  errorCode?: string;
}

// 관리자 방 목록 조회 API
export const getAdminRooms = async (params: AdminRoomsParams): Promise<AdminRoomsResponse> => {
  try {
    const queryString = new URLSearchParams(params as any).toString();
    const endpoint = `${API_CONFIG.ENDPOINTS.ADMIN.ROOMS}?${queryString}`;

    const response = await apiRequest<AdminRoomsResponse>(endpoint);

    // console.log('관리자 방 목록 조회 응답:', response);
    // console.log('📊 방 목록 pagination 구조:', response.data?.pagination);
    // console.log('🔍 상세 pagination 정보:', {
    //   page: response.data?.pagination?.page,
    //   totalPages: response.data?.pagination?.totalPages,
    //   total: response.data?.pagination?.total,
    //   size: response.data?.pagination?.size,
    //   roomsLength: response.data?.rooms?.length,
    // });

    // 강제 알림으로 pagination 정보 확인
    // console.warn('🚨 PAGINATION DEBUG:', JSON.stringify(response.data?.pagination, null, 2));

    return response;
  } catch (error) {
    console.error('관리자 방 목록 조회 오류:', error);
    throw error;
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

// 관리자 방 목록 무한 쿼리 Hook
export const useInfiniteAdminRooms = (params: Omit<AdminRoomsParams, 'page'>) => {
  return useInfiniteQuery({
    queryKey: ['infiniteAdminRooms', params],
    queryFn: ({ pageParam = 1 }) => getAdminRooms({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // console.warn('🚨 getNextPageParam 실행됨 (방 목록)!');
      const pagination = lastPage.data.pagination;
      const currentPage = pagination.page || 0; // 0부터 시작
      const totalPages = pagination.totalPages || 0;
      const hasNext = currentPage + 1 < totalPages; // 다음 페이지가 있는지 계산

      // console.log('🔄 getNextPageParam 호출 (방 목록):', {
      //   currentPage,
      //   totalPages,
      //   totalElements: pagination.total,
      //   hasNext,
      //   nextPageWillBe: hasNext ? allPages.length + 1 : undefined,
      // });

      return hasNext ? allPages.length + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000,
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
      page: number; // 현재 페이지 (0부터 시작)
      totalPages: number; // 총 페이지 수
      total: number; // 총 요소 수
      size: number; // 페이지 크기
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

    const queryString = new URLSearchParams(queryParams).toString();
    const endpoint = `${API_CONFIG.ENDPOINTS.ADMIN.SEARCH_USERS}?${queryString}`;

    const response = await apiRequest<AdminUsersResponse>(endpoint);

    // console.log('관리자 사용자 검색 응답:', response);
    // console.log('👥 사용자 목록 pagination 구조:', response.data?.pagination);
    // console.log('🔍 상세 사용자 pagination 정보:', {
    //   page: response.data?.pagination?.page,
    //   totalPages: response.data?.pagination?.totalPages,
    //   total: response.data?.pagination?.total,
    //   size: response.data?.pagination?.size,
    //   usersLength: response.data?.users?.length,
    //   role: queryParams.role,
    // });

    // 강제 알림으로 pagination 정보 확인
    // console.warn('🚨 USER PAGINATION DEBUG:', JSON.stringify(response.data?.pagination, null, 2));

    return response;
  } catch (error) {
    console.error('관리자 사용자 검색 오류:', error);
    throw error;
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

// 관리자 사용자 무한 쿼리 Hook
export const useInfiniteAdminUsers = (params: Omit<AdminUsersParams, 'page'>) => {
  return useInfiniteQuery({
    queryKey: ['infiniteAdminUsers', params],
    queryFn: ({ pageParam = 1 }) => getAdminUsers({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const pagination = lastPage.data.pagination;
      const currentPage = pagination.page || 0; // 0부터 시작
      const totalPages = pagination.totalPages || 0;
      const hasNext = currentPage + 1 < totalPages; // 다음 페이지가 있는지 계산

      // console.log('🔄 getNextPageParam 호출 (사용자 목록):', {
      //   role: params.role,
      //   currentPage,
      //   totalPages,
      //   totalElements: pagination.total,
      //   usersInThisPage: lastPage.data.users?.length || 0,
      //   hasNext,
      //   nextPageWillBe: hasNext ? allPages.length + 1 : undefined,
      // });

      return hasNext ? allPages.length + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000,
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
    console.log('📋 FormData 생성 시작:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });

    const formData = new FormData();
    formData.append('csvFile', file); // 'file' → 'csvFile'로 변경

    // FormData 내용 확인 (디버깅용)
    console.log('📦 FormData 내용 확인:');
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(
          `  ${key}: File {name: "${value.name}", size: ${value.size}, type: "${value.type}"}`,
        );
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }

    console.log('🌐 API 요청 시작:', createApiUrl('/api/admin/users/csv-signup'));

    const response = await fetch(createApiUrl('/api/admin/users/csv-signup'), {
      method: 'POST',
      headers: {
        // FormData를 사용할 때는 Content-Type을 설정하지 않음 (브라우저가 자동으로 multipart/form-data 설정)
      },
      credentials: 'include',
      body: formData,
    });

    console.log('📡 API 응답 상태:', {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ API 에러 응답:', errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ CSV 업로드 API 응답:', data);
    return data;
  } catch (error) {
    console.error('CSV 업로드 오류:', error);
    throw error;
  }
};

// CSV 업로드 Hook
export const useCsvUpload = () => {
  return useMutation({
    mutationFn: ({ file }: { file: File }) => uploadCsvSignup(file),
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


// 바디가 빈 경우도 해결하는 함수
export const deleteRoomApi = async (roomId: string): Promise<DeleteRoomResponse> => {
  const res = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.DELETE_ROOM(roomId)), {
    method: 'DELETE',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  // ✅ 빈 바디 안전 처리
  const text = await res.text();
  const data = text ? JSON.parse(text) : { success: true, message: 'OK', data: null };

  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
};


export const useDeleteRoom = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteRoomResponse, Error, string>({
    mutationFn: deleteRoomApi,
    onSuccess: (data, roomId) => {
      console.log('✅ 방 삭제 성공:', data);

      // 즉시 UI에서 제거 (optimistic update)
      queryClient.setQueryData<any>(['adminRooms'], (old: any) =>
        old ? { 
          ...old, 
          data: { 
            ...old.data, 
            rooms: old.data.rooms?.filter((r: any) => r.id !== roomId) ?? [] 
          } 
        } : old
      );

      // 무한 쿼리에서도 제거
      queryClient.setQueryData<any>(['infiniteAdminRooms'], (old: any) =>
        old ? {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            data: {
              ...page.data,
              rooms: page.data.rooms?.filter((r: any) => r.id !== roomId) ?? []
            }
          }))
        } : old
      );

      // 서버와 동기화 (모든 adminRooms 관련 쿼리 무효화)
      queryClient.invalidateQueries({ 
        queryKey: ['adminRooms'], 
        refetchType: 'active' 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['infiniteAdminRooms'], 
        refetchType: 'active' 
      });
    },
    onError: (err) => {
      console.error('❌ 방 삭제 실패:', err);
    },
  });
};

// 방 수정 관련 타입 정의
export interface UpdateRoomRequest {
  expiredAt: string;
  menteeIds: string[];
}

export interface UpdateRoomResponse {
  success: boolean;
  message: string;
  data: {
    roomId: string;
    expiredAt: string;
    menteeIds: string[];
  } | null;
  errorCode?: string;
}

// 방 수정 API 함수
export const updateRoomApi = async (
  roomId: string,
  data: UpdateRoomRequest,
): Promise<UpdateRoomResponse> => {
  try {
    console.log('🔄 방 수정 API 호출:', { roomId, data });

    const response = await fetch(createApiUrl(`/api/admin/rooms/${roomId}`), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ 방 수정 API 에러:', errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ 방 수정 API 응답:', result);
    return result;
  } catch (error) {
    console.error('❌ 방 수정 오류:', error);
    throw error;
  }
};

// 방 수정 Hook
export const useUpdateRoom = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateRoomResponse, Error, { roomId: string; data: UpdateRoomRequest }>({
    mutationFn: ({ roomId, data }) => updateRoomApi(roomId, data),
    onSuccess: (response, { roomId }) => {
      console.log('✅ 방 수정 성공:', response);

      // 방 목록 캐시들을 무효화하여 최신 데이터로 새로고침
      queryClient.invalidateQueries({ 
        queryKey: ['adminRooms'], 
        refetchType: 'active' 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['infiniteAdminRooms'], 
        refetchType: 'active' 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['rooms'], 
        refetchType: 'active' 
      });

      // 방 상세 정보 캐시도 무효화
      queryClient.invalidateQueries({ 
        queryKey: ['roomDetail', roomId], 
        refetchType: 'active' 
      });

      console.log('✅ 방 수정 완료 - 모든 방 관련 캐시 무효화');
    },
    onError: (error) => {
      console.error('❌ 방 수정 실패:', error);
    },
  });
};