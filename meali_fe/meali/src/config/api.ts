import { useAuthStore } from '../store/authStore';

// API 설정 상수들
export const API_CONFIG = {
  BASE_URL: import.meta.env.PROD ? 'http://i13a407.p.ssafy.io:8080' : '', // 프록시 사용
  //   BASE_URL: 'http://i13a407.p.ssafy.io:8080', // 직접 서버 연결
  // 개발환경과 프로덕션 환경에 따른 WebSocket URL 설정
  // WEBSOCKET_URL: import.meta.env.PROD
  //   ? 'wss://i13a407.p.ssafy.io/ws/chat' // 프로덕션: WSS 사용
  //   : 'ws://i13a407.p.ssafy.io:8082/ws/chat', // 개발: WS 사용 (포트 8082)
  // // 백업 WebSocket URL (메인이 실패할 경우)
  // WEBSOCKET_FALLBACK_URL: 'ws://localhost:8082/ws/chat',
  WEBSOCKET_URL: 'wss://i13a407.p.ssafy.io/ws/chat',
  ENDPOINTS: {
    AUTH: {
      LOGOUT: '/api/auth/signout',
      LOGIN: '/api/auth/signin',
      REFRESH: '/api/auth/refresh-access',
    },
    USER: {
      PROFILE: '/api/users/profile',
      PROFILE_IMAGE: '/api/users/profile/image',
      PASSWORD: '/api/users/password',
    },
    ROOM: {
      LIST: '/api/rooms',
    },
    NOTICE: {
      LIST: (roomId: string) => `/api/rooms/${roomId}/notices`,
      DETAIL: (roomId: string, noticeId: string) => `/api/rooms/${roomId}/notices/${noticeId}`,
      CREATE: (roomId: string) => `/api/rooms/${roomId}/notices`,
      UPDATE: (roomId: string, noticeId: string) => `/api/rooms/${roomId}/notices/${noticeId}`,
      DELETE: (roomId: string, noticeId: string) => `/api/rooms/${roomId}/notices/${noticeId}`,
    },
    ADMIN: {
      SIGNUP: '/api/admin/users/signup',
      SEARCH_USERS: '/api/admin/users/search',
      ROOMS: '/api/admin/rooms',
      CREATE_ROOM: '/api/admin/rooms',
      DELETE_ROOM: (roomId: string) => `/api/admin/rooms/${roomId}`,
    },
  },
  HEADERS: {
    'Content-Type': 'application/json',
  },
} as const;

// API URL 생성 헬퍼 함수
export const createApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// // API URL 생성 헬퍼 함수 (동일 오리진 상대경로만 작성하는 함수)
// export const createApiUrl = (endpoint: string): string => {
//   return `${endpoint}`;
// };

// 인증 헤더 생성 함수 (현재 미사용 - 쿠키 기반 인증으로 변경)
export const createAuthHeaders = (): Record<string, string> => {
  return {
    ...API_CONFIG.HEADERS,
  };
};

// 쿠키 기반 기본 헤더 생성 함수
export const createCookieHeaders = (): Record<string, string> => {
  return {
    ...API_CONFIG.HEADERS,
  };
};
