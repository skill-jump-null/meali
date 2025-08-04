import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import NoticeListPage from '../pages/NoticeListPage';
import NoticeFormPage from '../pages/NoticeFormPage';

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
  // 하위 호환성을 위한 라우트들 (roomId 없는 기존 경로들)
  {
    path: '/:roomId',
    element: <RoomRedirect />,
  },
]);

export default router;
