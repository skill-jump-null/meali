export const API_CONFIG = {
  BASE_URL: import.meta.env.PROD ? 'https://i13a407.p.ssafy.io' : '', // 개발 시 Vite 프록시 이용

  WEBSOCKET_URL: import.meta.env.PROD
    ? 'wss://i13a407.p.ssafy.io/ws/chat'
    : `ws://${window.location.host}/ws/chat`,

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
      PROBLEMS_HEALTH: (roomId: string) => `/api/${roomId}/problems/health`,
      PROBLEMS: (roomId: string) => `/api/${roomId}/problems`,
      PROBLEMS_GENERATE: (roomId: string) => `/api/${roomId}/problems/generate`,
      PROBLEMS_UPLOAD: (roomId: string) => `/api/${roomId}/problems/upload`,
      PROBLEMS_DETAIL: (roomId: string, problemId: string) => `/api/${roomId}/problems/${problemId}`,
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
      DELETE_USERS: '/api/admin/users',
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
