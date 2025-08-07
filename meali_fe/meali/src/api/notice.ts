import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';

// 공지사항 정보 타입
export interface Notice {
  noticeId: string;
  roomId: string;
  title: string;
  content: string;
  startDate: string | null;
  endDate: string | null;
  file: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

// 페이지네이션 정보 타입
export interface NoticePagination {
  currentPage: number;
  totalPages: number;
  totalElements: number;
  size: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// 공지사항 목록 조회 응답 타입
export interface NoticesResponse {
  success: boolean;
  message: string;
  data: {
    content: Notice[];
    pagination: NoticePagination;
  };
}

// 공지사항 목록 조회 요청 파라미터 타입
export interface NoticesParams {
  roomId: string;
  page?: number;
  size?: number;
}

// API 에러 타입
export interface NoticeApiError {
  success: false;
  errorCode: string;
  message: string;
}

// 공지사항 작성 요청 타입
export interface CreateNoticeRequest {
  title: string;
  content: string;
  startDate?: string | null;
  endDate?: string | null;
  file?: string | null;
}

// 공지사항 작성 응답 타입
export interface CreateNoticeResponse {
  success: boolean;
  message: string;
  data: Notice;
}

// 공지사항 목록 조회 API 함수
export const fetchNoticesApi = async (params: NoticesParams): Promise<NoticesResponse> => {
  const { roomId, page = 1, size = 20 } = params;

  // 쿼리 파라미터 생성
  const queryParams = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  });

  const response = await fetch(
    createApiUrl(`${API_CONFIG.ENDPOINTS.NOTICE.LIST(roomId)}?${queryParams}`),
    {
      method: 'GET',
      headers: API_CONFIG.HEADERS,
      credentials: 'include', // 쿠키 기반 인증
    },
  );

  const data = await response.json();

  if (!response.ok) {
    const error: NoticeApiError = data;
    throw new Error(error.message || '공지사항 목록 조회에 실패했습니다.');
  }

  return data;
};

// 공지사항 작성 API 함수
export const createNoticeApi = async (
  roomId: string,
  noticeData: CreateNoticeRequest,
): Promise<CreateNoticeResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.NOTICE.CREATE(roomId)), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify(noticeData),
  });

  const data = await response.json();

  if (!response.ok) {
    const error: NoticeApiError = data;
    throw new Error(error.message || '공지사항 작성에 실패했습니다.');
  }

  return data;
};

// useNotices - 공지사항 목록 조회 훅 (기본 페이지네이션)
export const useNotices = (roomId: string, page: number = 1, size: number = 20) => {
  return useQuery<NoticesResponse, Error>({
    queryKey: ['notices', roomId, page, size],
    queryFn: () => fetchNoticesApi({ roomId, page, size }),
    enabled: !!roomId, // roomId가 있을 때만 실행
    staleTime: 1 * 60 * 1000, // 1분간 캐시 유지
    retry: 1,
  });
};

// useInfiniteNotices - 공지사항 무한 스크롤 훅
export const useInfiniteNotices = (roomId: string, size: number = 20) => {
  return useInfiniteQuery<NoticesResponse, Error>({
    queryKey: ['notices-infinite', roomId, size],
    queryFn: ({ pageParam = 1 }) => fetchNoticesApi({ roomId, page: pageParam as number, size }),
    enabled: !!roomId, // roomId가 있을 때만 실행
    getNextPageParam: (lastPage) => {
      // 안전성 체크 추가
      if (!lastPage?.data?.pagination) return undefined;

      // 다음 페이지가 있으면 currentPage + 1, 없으면 undefined
      return lastPage.data.pagination.hasNext
        ? lastPage.data.pagination.currentPage + 1
        : undefined;
    },
    staleTime: 1 * 60 * 1000, // 1분간 캐시 유지
    retry: 1,
    initialPageParam: 1,
  });
};

// useCreateNotice - 공지사항 작성 훅
export const useCreateNotice = (roomId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateNoticeResponse, Error, CreateNoticeRequest>({
    mutationFn: (noticeData) => createNoticeApi(roomId, noticeData),

    // Optimistic Update: 작성 즉시 UI에 반영
    onMutate: async (newNotice) => {
      console.log('🚀 Optimistic Update 시작:', newNotice);

      // 진행 중인 쿼리 취소
      await queryClient.cancelQueries({ queryKey: ['notices-infinite', roomId] });

      // 현재 데이터 백업
      const previousData = queryClient.getQueryData(['notices-infinite', roomId]);

      // 임시 공지사항 객체 생성
      const tempNotice: Notice = {
        noticeId: `temp-${Date.now()}`, // 임시 ID
        roomId: roomId,
        title: newNotice.title,
        content: newNotice.content,
        startDate: newNotice.startDate || null,
        endDate: newNotice.endDate || null,
        file: newNotice.file || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: 'temp-user', // 임시 사용자 ID
      };

      // 무한 스크롤 데이터에 새 공지사항 추가
      queryClient.setQueryData(['notices-infinite', roomId], (old: any) => {
        if (!old?.pages?.[0]) return old;

        const newPages = [...old.pages];
        newPages[0] = {
          ...newPages[0],
          data: {
            ...newPages[0].data,
            content: [tempNotice, ...newPages[0].data.content], // notices → content
          },
        };

        return {
          ...old,
          pages: newPages,
        };
      });

      return { previousData };
    },

    onSuccess: (data) => {
      console.log('✅ 공지사항 작성 성공:', data);

      // 실제 데이터로 교체하기 위해 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: ['notices-infinite', roomId],
        exact: false,
      });

      queryClient.invalidateQueries({
        queryKey: ['notices', roomId],
        exact: false,
      });

      console.log('🔄 쿼리 무효화 완료');
    },

    onError: (error, newNotice, context: any) => {
      console.error('❌ 공지사항 작성 실패:', error);

      // 실패 시 이전 데이터로 복원
      if (context?.previousData) {
        queryClient.setQueryData(['notices-infinite', roomId], context.previousData);
      }
    },

    // 성공/실패 상관없이 최종적으로 실행
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notices-infinite', roomId] });
    },
  });
};
