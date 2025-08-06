// Route 설정 인터페이스
export interface RouteConfig {
  path: string;
  name: string;
  element: React.ComponentType;
  protected?: boolean;
}

// Route 파라미터 타입
export interface RouteParams extends Record<string, string | undefined> {
  roomId?: string;
  noticeId?: string;
}

// Route 경로 생성 함수들
export const routes = {
  // 기본 경로
  home: '/',

  // 관리자 경로
  admin: {
    rooms: '/admin/rooms',
    createRoom: '/admin/rooms/create',
    mentors: '/admin/mentors',
    mentees: '/admin/mentees',
    signup: '/admin/signup',
  },

  // Room 관련 경로
  room: (roomId: string) => `/room/${roomId}`,
  roomNotices: (roomId: string) => `/room/${roomId}/notices`,
  roomNoticeCreate: (roomId: string) => `/room/${roomId}/notices/create`,
  roomNoticeEdit: (roomId: string, noticeId: string) => `/room/${roomId}/notices/${noticeId}/edit`,

  // 하위 호환성을 위한 레거시 경로들
  legacy: {
    notices: '/notices',
    noticeCreate: '/notices/create',
    noticeEdit: (id: string) => `/notices/${id}/edit`,
  },
} as const;

// 경로 타입
export type RoutePaths = string;

// 네비게이션 옵션
export interface NavigationOptions {
  replace?: boolean;
  state?: any;
}
