import { useNavigate, useParams } from 'react-router-dom';
import { routes, RouteParams, NavigationOptions } from './types';

// 앱 네비게이션 훅
export const useAppNavigate = () => {
  const navigate = useNavigate();
  const params = useParams<RouteParams>();
  const currentRoomId = params.roomId;

  return {
    // 기본 네비게이션
    goBack: () => navigate(-1),
    goHome: (options?: NavigationOptions) => navigate(routes.home, options),

    // 관리자 네비게이션
    admin: {
      goToRooms: (options?: NavigationOptions) => navigate(routes.admin.rooms, options),
      goToCreateRoom: (options?: NavigationOptions) => navigate(routes.admin.createRoom, options),
      goToMentors: (options?: NavigationOptions) => navigate(routes.admin.mentors, options),
      goToMentees: (options?: NavigationOptions) => navigate(routes.admin.mentees, options),
      goToSignup: (options?: NavigationOptions) => navigate(routes.admin.signup, options),
      goToSignupFrom: (from: 'mentors' | 'mentees', options?: NavigationOptions) =>
        navigate(`/admin/signup/${from}`, options),
    },

    // 로그아웃 (인증 관련)
    logout: () => {
      // 토큰 제거
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
      // 홈으로 이동
      navigate(routes.home, { replace: true });
    },

    // Room 기반 네비게이션
    goToNotices: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomNotices(targetRoomId), options);
    },

    goToCreateNotice: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomNoticeCreate(targetRoomId), options);
    },

    goToEditNotice: (noticeId: string, roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomNoticeEdit(targetRoomId, noticeId), options);
    },

    // Room 진입
    goToRoom: (roomId: string, options?: NavigationOptions) => {
      navigate(routes.room(roomId), options);
    },

    // 레거시 지원 (하위 호환성)
    legacy: {
      goToNotices: (options?: NavigationOptions) => navigate(routes.legacy.notices, options),
      goToCreateNotice: (options?: NavigationOptions) =>
        navigate(routes.legacy.noticeCreate, options),
      goToEditNotice: (id: string, options?: NavigationOptions) =>
        navigate(routes.legacy.noticeEdit(id), options),
    },
  };
};

// Room 파라미터 훅
export const useRoomParams = () => {
  const params = useParams<RouteParams>();

  return {
    roomId: params.roomId,
    noticeId: params.noticeId,
    hasRoomId: !!params.roomId,
    hasNoticeId: !!params.noticeId,
  };
};

export default useAppNavigate;
