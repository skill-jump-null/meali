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
export interface RoomFormData {
  startDate: string;
  endDate: string;
  mentorList: string[];
  menteeList: string[];
}

export interface CreateRoomRequest {
  title: string;
  startDate: string;
  endDate: string;
  mentorIds: string[];
  menteeIds: string[];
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
): CreateRoomRequest => ({
  title,
  startDate: formData.startDate,
  endDate: formData.endDate,
  mentorIds: formData.mentorList,
  menteeIds: formData.menteeList,
});

// 방 생성 API 함수
export const createRoomApi = async (data: CreateRoomRequest): Promise<CreateRoomResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.CREATE_ROOM), {
    method: 'POST',
    headers: createAuthHeaders(),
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
