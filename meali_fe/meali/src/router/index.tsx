import { createBrowserRouter, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/DashBoradPage';
import NoticeListPage from '../pages/NoticeListPage';
import NoticeFormPage from '../pages/NoticeFormPage';
import SignupPage from '../pages/SignupPage';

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
    path: '/signup', // 회원가입 페이지
    element: <SignupPage />,
  },
]);

export default router;
