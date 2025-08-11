export const API_CONFIG = {
  BASE_URL: import.meta.env.PROD
    ? 'https://i13a407.p.ssafy.io:8080' // 프로덕션 - https 프로토콜로 변경 권장
    : '', // 개발 시 Vite 프록시 이용

  // WebSocket URL 자동 분기 (개발 환경은 프록시 타게, 프로덕션은 실제 서버)
  WEBSOCKET_URL: import.meta.env.PROD
    ? 'wss://i13a407.p.ssafy.io/ws/chat'
    : 'ws://localhost:5173/ws/chat', // 프록시 타게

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

// 인증 헤더 생성 함수 (현재 쿠키 기반이라 기본값만 둠)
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
