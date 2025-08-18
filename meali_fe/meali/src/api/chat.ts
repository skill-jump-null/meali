import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';

// 채팅 메시지 타입 정의
export interface ChatMessage {
  chatMessageId: string;
  userId: string;
  userName: string;
  profileImage: string;
  content: string;
  createdAt: string;
  originMessageId: string;
  originMessageContent: string | null;
}

// 채팅 목록 조회 응답 타입
export interface ChatMessagesResponse {
  success: boolean;
  message: ChatMessage;
  data: {
    messages: ChatMessage[];
    hasMore: boolean;
    cursor: string;
  };
}

// 채팅 목록 조회 파라미터 타입
export interface ChatMessagesParams {
  roomId: string;
  before?: string;
  after?: string;
  limit?: number;
}

// 채팅 메시지 목록 조회 API 함수
export const fetchChatMessagesApi = async (
  params: ChatMessagesParams,
): Promise<ChatMessagesResponse> => {
  const queryParams = new URLSearchParams();

  if (params.before) queryParams.append('before', params.before);
  if (params.after) queryParams.append('after', params.after);
  if (params.limit) queryParams.append('limit', params.limit.toString());

  const queryString = queryParams.toString();
  const url = `/api/rooms/${params.roomId}/chats${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(createApiUrl(url), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `채팅 메시지 조회 실패: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  const result = await response.json();

  return result;
};

// useChatMessages - 채팅 메시지 목록 조회 (무한 스크롤 지원)
export const useChatMessages = (roomId: string, limit: number = 50) => {
  return useInfiniteQuery({
    queryKey: ['chatMessages', roomId],
    queryFn: ({ pageParam }: { pageParam: string | undefined }) =>
      fetchChatMessagesApi({
        roomId,
        before: pageParam,
        limit,
      }),
    enabled: !!roomId,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      return lastPage.data.hasMore ? lastPage.data.cursor : undefined;
    },
    staleTime: 1000 * 10, // 10초간 캐시 유지 (더 자주 새로고침)
    refetchOnWindowFocus: true, // 윈도우 포커스 시 자동 새로고침
  });
};

// 최신 메시지 조회 (새 메시지 확인용)
export const useLatestChatMessages = (roomId: string, afterMessageId?: string) => {
  return useQuery({
    queryKey: ['latestChatMessages', roomId, afterMessageId],
    queryFn: () =>
      fetchChatMessagesApi({
        roomId,
        after: afterMessageId,
        limit: 100,
      }),
    enabled: !!roomId && !!afterMessageId,
    staleTime: 0, // 항상 최신 데이터 요청
  });
};
