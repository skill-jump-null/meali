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
  problemId?: string;
}

// Route 경로 생성 함수들
export const routes = {
  // 기본 경로
  home: '/',

  // Dashboard 경로 - JWT 토큰에서 사용자 정보 추출
  dashboard: '/dashboard',

  // 마이페이지 경로
  myPage: '/mypage',

  // 관리자 경로
  admin: {
    rooms: '/admin/rooms',
    createRoom: '/admin/rooms/create',
    mentors: '/admin/mentors',
    mentees: '/admin/mentees',
    signupFrom: (from: 'mentors' | 'mentees') => `/admin/signup/${from}`,
  },

  // Room 관련 경로
  room: (roomId: string) => `/room/${roomId}`,
  roomNotices: (roomId: string) => `/room/${roomId}/notices`,
  roomNoticeCreate: (roomId: string) => `/room/${roomId}/notices/create`,
  roomNoticeEdit: (roomId: string, noticeId: string) => `/room/${roomId}/notices/${noticeId}/edit`,
  roomChat: (roomId: string) => `/room/${roomId}/chat`,
  roomAIProblem: (roomId: string) => `/room/${roomId}/ai-problem`,
  roomAIProblemDetail: (roomId: string, problemId: string) => `/room/${roomId}/ai-problem/${problemId}`,
  roomStudy: (roomId: string) => `/room/${roomId}/study`,
} as const;

// 경로 타입
export type RoutePaths = string;

// 네비게이션 옵션
export interface NavigationOptions {
  replace?: boolean;
  state?: any;
}
