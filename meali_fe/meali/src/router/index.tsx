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

// Router 구성
export const router = createBrowserRouter([
  {
    path: '/', // 랜딩 페이지
    element: <LandingPage />,
  },
  {
    path: '/dashboard/:userId', // 대시보드 페이지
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
    path: '/room/:roomId/notices/create', // 공지사항 작성 페이지
    element: <NoticeFormPage />,
  },
  {
    path: '/room/:roomId/notices/:noticeId/edit', // 공지사항 수정 페이지
    element: <NoticeFormPage />,
  },
  {
    path: '/:roomId',
    element: <RoomRedirect />,
  },
  {
    path: '/admin/rooms',
    element: <AdminRoomPage />,
  },
  {
    path: '/admin/rooms/create',
    element: <AdminCreateRoomPage />,
  },
  {
    path: '/admin/mentors',
    element: <AdminMentorPage />,
  },
  {
    path: '/admin/mentees',
    element: <AdminMenteePage />,
  },
  {
    path: '/admin/signup',
    element: <AdminSignupPage />,
  },
  {
    path: '/admin/signup/:from',
    element: <AdminSignupPage />,
  },
]);

export default router;
