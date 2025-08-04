import { useNavigate } from 'react-router-dom';
import { routes } from './types';

export const useAppNavigate = () => {
  const navigate = useNavigate();

  return {
    goBack: () => navigate(-1),
    goHome: () => navigate(routes.home),
    goToNotices: () => navigate(routes.notices),
    goToCreateNotice: () => navigate(routes.noticeCreate),
    goToEditNotice: (id: string) => navigate(routes.noticeEdit(id)),
  };
};

export default useAppNavigate;
