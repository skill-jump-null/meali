import { createAuthHeaders } from '../config/api';

// 방 생성 요청 데이터 타입
export interface CreateRoomRequest {
  title: string;
  mentorId: string;
  menteeids: string[];
  expiredAt: string;
  createdAt: string;
}

// 방 생성 응답 데이터 타입
export interface CreateRoomResponse {
  id: string;
  title: string;
  mentorId: string;
  menteeids: string[];
  expiredAt: string;
  createdAt: string;
}

// RoomForm 데이터를 API 요청 형식으로 변환
export const convertRoomFormToApiFormat = (
  formData: {
    startDate: string;
    endDate: string;
    mentorList: string[];
    menteeList: string[];
  },
  title: string = '새로운 방',
): CreateRoomRequest => {
  const now = new Date().toISOString();
  const expiredAt = new Date(formData.endDate).toISOString();

  return {
    title,
    // 임시로 멘토 이름을 ID로 사용 (실제로는 사용자 ID 매핑이 필요)
    mentorId: formData.mentorList[0] || '',
    // 임시로 멘티 이름을 ID로 사용 (실제로는 사용자 ID 매핑이 필요)
    menteeids: formData.menteeList,
    expiredAt,
    createdAt: now,
  };
};

// 방 생성 API 함수
export const createRoomApi = async (
  requestData: CreateRoomRequest,
): Promise<CreateRoomResponse> => {
  const headers = createAuthHeaders();

  const response = await fetch('/api/rooms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || `방 생성에 실패했습니다: ${response.status}`);
  }

  return response.json();
};

// React Query용 훅
export const useCreateRoom = () => {
  const createRoom = async (requestData: CreateRoomRequest) => {
    return await createRoomApi(requestData);
  };

  return {
    createRoom,
    isPending: false, // React Query 사용 시 실제 상태로 교체
  };
};
