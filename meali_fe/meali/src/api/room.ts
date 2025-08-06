import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl, createAuthHeaders } from '../config/api';
import { useAuth } from './auth';
import { UserData } from './user';

// 방 정보 타입
export interface Room {
  roomId: string;
  participantCount: number;
  createdAt: string;
  expiredAt: string;
  mentor: RoomMentor | null;
  mentees: RoomMentee[] | null;
}

export interface RoomMentee {
  name: string;
  school: string;
  grade: string;
} // 방 목록 - 멘티 정보 타입

export interface RoomMentor {
  name: string;
} // 방 목록 - 멘토 정보 타입

// API 응답 타입
export interface RoomsResponse {
  success: boolean;
  message: string;
  data: Room[];
}

// 방 목록 조회 API 함수
export const fetchRoomsApi = async (): Promise<RoomsResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.LIST), {
    method: 'GET',
    // headers: createAuthHeaders(),
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '방 목록 조회에 실패했습니다.');
  }

  return data;
};

// useRooms - 방 목록 조회
export const useRooms = () => {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.userId;

  return useQuery<RoomsResponse, Error>({
    queryKey: ['rooms', userId], // 사용자 ID 포함
    queryFn: () => {
      console.log('🚀 Starting rooms fetch...');
      return fetchRoomsApi();
    },
    enabled: isAuthenticated && !!userId, // 사용자 ID가 있을 때만 실행
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

// 방 생성을 위한 타입들 (RoomForm과 호환)
export interface SelectedUser {
  id: string;
  name: string;
}

export interface RoomFormData {
  startDate: string;
  endDate: string;
  mentorList: SelectedUser[];
  menteeList: SelectedUser[];
}

export interface CreateRoomRequest {
  title: string;
  mentorId: string;
  menteeids: string[];
  expiredAt: string;
  createdAt: string;
}

export interface CreateRoomResponse {
  success: boolean;
  message: string;
  data?: {
    roomId: string;
  };
}

// RoomFormData를 API 요청 형식으로 변환
export const convertRoomFormToApiFormat = (
  formData: RoomFormData,
  title: string,
): CreateRoomRequest => {
  // 시작일을 createdAt으로 사용 (ISO 8601 형식으로 변환)
  const createdAt = new Date(formData.startDate).toISOString();
  // 종료일을 expiredAt으로 사용 (ISO 8601 형식으로 변환)
  const expiredAt = new Date(formData.endDate).toISOString();

  // 멘토는 한 명만 있어야 함
  if (formData.mentorList.length !== 1) {
    throw new Error('멘토는 정확히 한 명이어야 합니다.');
  }

  return {
    title,
    mentorId: formData.mentorList[0].id,
    menteeids: formData.menteeList.map((mentee) => mentee.id),
    expiredAt,
    createdAt,
  };
};

// 방 생성 API 함수
export const createRoomApi = async (data: CreateRoomRequest): Promise<CreateRoomResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.CREATE_ROOM), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || '방 생성에 실패했습니다.');
  }

  return result;
};

// useCreateRoom - 방 생성 훅
export const useCreateRoom = () => {
  const queryClient = useQueryClient();

  const createRoomMutation = useMutation<CreateRoomResponse, Error, CreateRoomRequest>({
    mutationFn: createRoomApi,
    onSuccess: () => {
      // 방 목록 캐시 무효화하여 새로운 방이 목록에 반영되도록 함
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });

  return {
    createRoom: createRoomMutation.mutate,
    createRoomAsync: createRoomMutation.mutateAsync,
    isLoading: createRoomMutation.isPending,
    error: createRoomMutation.error,
    isSuccess: createRoomMutation.isSuccess,
  };
};

// Admin 방 목록 조회 파라미터 타입
export interface AdminRoomsParams {
  page: number;
  size: number;
  status: 'active' | 'expired' | 'all';
}

// Admin 방 목록 조회 API 함수
export const fetchAdminRoomsApi = async (params: AdminRoomsParams): Promise<RoomsResponse> => {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
    status: params.status,
  });

  const response = await fetch(createApiUrl(`${API_CONFIG.ENDPOINTS.ADMIN.ROOMS}?${queryParams}`), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 쿠키 기반 인증 사용
  });

  if (!response.ok) {
    // 응답이 실패한 경우, 응답 내용을 텍스트로 읽어 자세한 오류 정보 제공
    const errorText = await response.text();
    throw new Error(
      `Admin 방 목록 조회 실패: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  // 응답의 Content-Type 확인
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.indexOf('application/json') !== -1) {
    // JSON 응답인 경우에만 JSON으로 파싱
    const result = await response.json();
    console.log('Admin rooms API response:', result); // 디버깅용 로그
    return result;
  } else {
    // JSON이 아닌 응답을 받은 경우
    const responseText = await response.text();
    throw new Error(
      `예상치 못한 응답 형식: ${contentType || 'none'} - ${responseText.substring(0, 200)}...`,
    );
  }
};

// useAdminRooms - Admin 방 목록 조회 훅
export const useAdminRooms = (params: AdminRoomsParams) => {
  return useQuery({
    queryKey: ['adminRooms', params],
    queryFn: () => fetchAdminRoomsApi(params),
    staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    gcTime: 1000 * 60 * 10, // 10분간 가비지 컬렉션 지연
  });
};
