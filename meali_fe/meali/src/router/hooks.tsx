import { useNavigate, useParams } from 'react-router-dom';
import { routes, RouteParams, NavigationOptions } from './types';
import { useAuthStore } from '../store/authStore';

// 앱 네비게이션 훅
export const useAppNavigate = () => {
  const navigate = useNavigate();
  const params = useParams<RouteParams>();
  const currentRoomId = params.roomId;
  const user = useAuthStore((state) => state.user);

  return {
    // 기본 네비게이션
    goBack: () => navigate(-1),
    goHome: (options?: NavigationOptions) => navigate(routes.home, options),
    goToMyPage: (options?: NavigationOptions) => navigate(routes.myPage, options),

    // Dashboard 네비게이션
    goToDashboard: (options?: NavigationOptions) => {
      navigate(routes.dashboard, options);
    },

    // 관리자 네비게이션
    admin: {
      goToRooms: (options?: NavigationOptions) => navigate(routes.admin.rooms, options),
      goToCreateRoom: (options?: NavigationOptions) => navigate(routes.admin.createRoom, options),
      goToEditRoom: (roomId: string, roomData?: any, options?: NavigationOptions) =>
        navigate(`/admin/rooms/edit/${roomId}`, {
          state: { roomData, isEdit: true },
          ...options,
        }),
      goToMentors: (options?: NavigationOptions) => navigate(routes.admin.mentors, options),
      goToMentees: (options?: NavigationOptions) => navigate(routes.admin.mentees, options),
      goToSignupFrom: (from: 'mentors' | 'mentees', options?: NavigationOptions) =>
        navigate(`/admin/signup/${from}`, options),
    },

    // 로그아웃
    logout: () => {
      useAuthStore.getState().logout();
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
    }, // 공지사항 목록 페이지로 이동

    goToCreateNotice: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomNoticeCreate(targetRoomId), options);
    }, // 공지사항 작성 페이지로 이동

    goToEditNotice: (noticeId: string, roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomNoticeEdit(targetRoomId, noticeId), options);
    }, // 공지사항 수정 페이지로 이동

    goToChat: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomChat(targetRoomId), options);
    }, // 채팅 페이지로 이동

    goToAIProblem: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomAIProblem(targetRoomId), options);
    }, // AI 문제 페이지로 이동

    goToAIProblemDetail: (problemId: string, roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomAIProblemDetail(targetRoomId, problemId), options);
    }, // AI 문제 상세 페이지로 이동

    goToStudy: (roomId?: string, options?: NavigationOptions) => {
      const targetRoomId = roomId || currentRoomId;
      if (!targetRoomId) {
        console.warn('Room ID가 필요합니다.');
        return;
      }
      navigate(routes.roomStudy(targetRoomId), options);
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
    problemId: params.problemId,
    hasRoomId: !!params.roomId,
    hasNoticeId: !!params.noticeId,
    hasProblemId: !!params.problemId,
  };
};

export default useAppNavigate;
