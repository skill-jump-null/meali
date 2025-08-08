import { useAuthStore } from '../store/authStore';

// API 설정 상수들
export const API_CONFIG = {
  // BASE_URL: 'http://70.12.246.155:8080',
  BASE_URL: import.meta.env.PROD ? 'http://i13a407.p.ssafy.io:8080' : '', // 프록시 사용
  //   BASE_URL: 'http://i13a407.p.ssafy.io:8080', // 직접 서버 연결
  //   BASE_URL: 'http://70.12.246.155:8080',
  WEBSOCKET_URL: 'ws://i13a407.p.ssafy.io:8082/ws/chat', // 채팅 소켓 서버
  // 개발 환경에서 WebSocket 서버에 연결할 수 없을 때 모크 모드 사용
  USE_MOCK_WEBSOCKET: import.meta.env.DEV && !import.meta.env.VITE_WEBSOCKET_ENABLED,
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

// 인증 헤더 생성 함수 (현재 미사용 - 쿠키 기반 인증으로 변경)
export const createAuthHeaders = (): Record<string, string> => {
  return {
    ...API_CONFIG.HEADERS,
    // ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
  };
};

// 쿠키 기반 기본 헤더 생성 함수
export const createCookieHeaders = (): Record<string, string> => {
  return {
    ...API_CONFIG.HEADERS,
  };
};
