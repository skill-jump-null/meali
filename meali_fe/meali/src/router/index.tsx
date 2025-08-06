import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import NoticeListPage from '../pages/NoticeListPage';
import NoticeFormPage from '../pages/NoticeFormPage';
import AdminSignupPage from '../pages/AdminSignupPage';
import AdminRoomPage from '../pages/AdminRoomPage';
import AdminMentorPage from '../pages/AdminMentorPage';
import AdminMenteePage from '../pages/AdminMenteePage';
import AdminCreateRoomPage from '../pages/AdminCreateRoomPage';

// 리다이렉트 컴포넌트
const RoomRedirect = () => {
  const { roomId } = useParams();
  return <Navigate to={`/room/${roomId}/notices`} replace />;
};

// Router 구성
export const router = createBrowserRouter([
  // 랜딩 페이지
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/room/:roomId',
    element: <Navigate to="notices" replace />,
  },
  {
    path: '/room/:roomId/notices',
    element: <NoticeListPage />,
  },
  {
    path: '/room/:roomId/notices/create',
    element: <NoticeFormPage />,
  },
  {
    path: '/room/:roomId/notices/:noticeId/edit',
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
