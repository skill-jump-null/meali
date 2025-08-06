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

    // Dashboard 네비게이션
    goToDashboard: (userId: string, options?: NavigationOptions) => {
      navigate(routes.dashboard(userId), options);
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
