import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl } from '../config/api';

// 문제 생성 서비스 상태 확인 응답 타입
export interface ProblemsHealthResponse {
  success: boolean;
  message: string;
  data: string;
  errorCode: string;
}

// 문제 정보 타입
export interface Problem {
  id: string;
  title: string;
  thumbnail: string;
  createdAt: string;
}

// 문제 전체 조회 응답 타입
export interface ProblemsResponse {
  success: boolean;
  message: string;
  data: Problem[];
  errorCode: string;
}

// 문제 생성 요청 타입
export interface GenerateProblemRequest {
  imagePath: string;
  subject: string;
}

// 문제 생성 응답 타입
export interface GenerateProblemResponse {
  success: boolean;
  message: string;
  data: Problem;
  errorCode: string;
}

// 이미지 업로드 응답 타입
export interface UploadImageResponse {
  success: boolean;
  message: string;
  data: {
    imageUrl: string;
  };
  errorCode: string;
}

// 문제 상세 정보 타입
export interface ProblemDetail {
  id: string;
  subject: string;
  title: string;
  thumbnailUrl: string;
  problem: string;
  answer: string;
  error: string;
}

// 문제 상세 조회 응답 타입
export interface ProblemDetailResponse {
  success: boolean;
  message: string;
  data: ProblemDetail;
  errorCode: string;
}

// 문제 상세 조회 API 함수
export const getProblemDetailApi = async (roomId: string, problemId: string): Promise<ProblemDetailResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.PROBLEMS_DETAIL(roomId, problemId)), {
    method: 'GET',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '문제 상세 조회에 실패했습니다.');
  }

  return data;
};

// 이미지 업로드 API 함수
export const uploadImageApi = async (roomId: string, imageFile: File): Promise<UploadImageResponse> => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.PROBLEMS_UPLOAD(roomId)), {
    method: 'POST',
    headers: {
      // Content-Type은 FormData를 사용하므로 자동으로 설정됨
    },
    credentials: 'include',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '이미지 업로드에 실패했습니다.');
  }

  return data;
};

// 문제 생성 서비스 상태 확인 API 함수
export const checkProblemsHealthApi = async (roomId: string): Promise<ProblemsHealthResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.PROBLEMS_HEALTH(roomId)), {
    method: 'GET',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '문제 생성 서비스 상태 확인에 실패했습니다.');
  }

  return data;
};

// 문제 전체 조회 API 함수
export const getProblemsApi = async (roomId: string): Promise<ProblemsResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.PROBLEMS(roomId)), {
    method: 'GET',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '문제 조회에 실패했습니다.');
  }

  return data;
};

// useProblemsHealth - 문제 생성 서비스 상태 확인 훅
export const useProblemsHealth = (roomId: string | undefined) => {
  return useQuery<ProblemsHealthResponse, Error>({
    queryKey: ['problemsHealth', roomId],
    queryFn: () => (roomId ? checkProblemsHealthApi(roomId) : Promise.reject('No roomId provided')),
    enabled: !!roomId,
    staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    retry: 3,
  });
};

// 문제 생성 API 함수
export const generateProblemApi = async (
  roomId: string, 
  data: GenerateProblemRequest
): Promise<GenerateProblemResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ROOM.PROBLEMS_GENERATE(roomId)), {
    method: 'POST',
    headers: API_CONFIG.HEADERS,
    credentials: 'include',
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || '문제 생성에 실패했습니다.');
  }

  return result;
};

// useProblems - 문제 전체 조회 훅
export const useProblems = (roomId: string | undefined) => {
  return useQuery<ProblemsResponse, Error>({
    queryKey: ['problems', roomId],
    queryFn: () => (roomId ? getProblemsApi(roomId) : Promise.reject('No roomId provided')),
    enabled: !!roomId,
    staleTime: 2 * 60 * 1000, // 2분간 캐시 유지
    retry: 3,
  });
};

// useProblemDetail - 문제 상세 조회 훅
export const useProblemDetail = (roomId: string | undefined, problemId: string | undefined) => {
  return useQuery<ProblemDetailResponse, Error>({
    queryKey: ['problemDetail', roomId, problemId],
    queryFn: () => (roomId && problemId ? getProblemDetailApi(roomId, problemId) : Promise.reject('No roomId or problemId provided')),
    enabled: !!roomId && !!problemId,
    staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    retry: 3,
  });
};

// useUploadImage - 이미지 업로드 훅
export const useUploadImage = () => {
  return useMutation<UploadImageResponse, Error, { roomId: string; imageFile: File }>({
    mutationFn: ({ roomId, imageFile }) => uploadImageApi(roomId, imageFile),
    onSuccess: (data) => {
      console.log('✅ 이미지 업로드 성공:', data);
    },
    onError: (error) => {
      console.error('❌ 이미지 업로드 실패:', error);
    },
  });
};

// useGenerateProblem - 문제 생성 훅
export const useGenerateProblem = () => {
  const queryClient = useQueryClient();

  return useMutation<GenerateProblemResponse, Error, { roomId: string; data: GenerateProblemRequest }>({
    mutationFn: ({ roomId, data }) => generateProblemApi(roomId, data),
    onSuccess: (data, { roomId }) => {
      // 문제 목록 캐시 무효화하여 새로 생성된 문제가 목록에 반영되도록 함
      queryClient.invalidateQueries({ queryKey: ['problems', roomId] });
      console.log('✅ 문제 생성 성공:', data);
    },
    onError: (error) => {
      console.error('❌ 문제 생성 실패:', error);
    },
  });
};
