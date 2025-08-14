import { createBrowserRouter, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/DashBoradPage';
import NoticeListPage from '../pages/NoticeListPage';
import NoticeFormPage from '../pages/NoticeFormPage';
import AdminSignupPage from '../pages/AdminSignupPage';
import AdminRoomPage from '../pages/AdminRoomPage';
import AdminMentorPage from '../pages/AdminMentorPage';
import AdminMenteePage from '../pages/AdminMenteePage';
import AdminCreateRoomPage from '../pages/AdminCreateRoomPage';
import ProtectedRoute from './ProtectedRoute';
import StudyRoomPage from '../pages/StudyRoomPage';
import ChatPage from '../pages/ChatPage';
import MyPage from '../pages/MyPage';
import AIProblemPage from '../pages/AIProblemPage';
import AIProblemDetailPage from '../pages/AIProblemDetailPage';

// Router 구성
export const router = createBrowserRouter([
  {
    path: '/', // 랜딩 페이지
    element: <LandingPage />,
  },
  {
    path: '/dashboard', // userId 제거 - JWT 토큰에서 사용자 정보 추출
    element: <DashboardPage />,
  },
  {
    path: '/room/:roomId', // 공지사항 목록 페이지로 리다이렉트
    element: <Navigate to="notices" replace />,
  },
  {
    path: '/room/:roomId/notices', // 공지사항 목록 페이지
    element: <NoticeListPage />,
  },
  {
    path: '/room/:roomId/study', // 스터디룸 페이지
    element: <StudyRoomPage />, // 잠시만 넣은거임 나중에 바꾸셈
  },
  {
    path: '/room/:roomId/notices/create', // 공지사항 작성 페이지
    element: <NoticeFormPage />,
  },
  {
    path: '/room/:roomId/notices/:noticeId/edit', // 공지사항 수정 페이지
    element: <NoticeFormPage />,
  },
  {
    path: '/room/:roomId/chat', // 채팅 페이지
    element: <ChatPage />,
  },
  {
    path: '/room/:roomId/ai-problem', // AI 문제 페이지
    element: <AIProblemPage />,
  },
  {
    path: '/room/:roomId/ai-problem/:problemId', // AI 문제 상세 페이지
    element: <AIProblemDetailPage />,
  },
  {
    path: '/mypage', // 마이페이지
    element: <MyPage />,
  },
  {
    path: '/admin/rooms',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminRoomPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/rooms/create',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminCreateRoomPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/rooms/edit/:roomId',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminCreateRoomPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/mentors',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminMentorPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/mentees',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminMenteePage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/signup/:from',
    element: (
      <ProtectedRoute requiredRole="ADMIN">
        <AdminSignupPage />
      </ProtectedRoute>
    ),
  },
]);

export default router;
