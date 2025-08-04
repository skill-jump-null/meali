import { createBrowserRouter } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import NoticeListPage from '../pages/NoticeListPage';
import NoticeFormPage from '../pages/NoticeFormPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/notices',
    element: <NoticeListPage />,
  },
  {
    path: '/notices/create',
    element: <NoticeFormPage />,
  },
  {
    path: '/notices/:id/edit',
    element: <NoticeFormPage />,
  },
]);

export default router;
