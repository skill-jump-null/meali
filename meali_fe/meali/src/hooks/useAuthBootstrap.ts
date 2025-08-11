import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { apiGet } from '@/api/request';
import { API_CONFIG } from '@/config/api';

export const useAuthBootstrap = () => {
  const setStatus = useAuthStore((s) => s.setStatus);
  const setUser = useAuthStore((s) => s.setUser);
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (status !== 'idle') return; // only once
    setStatus('loading');

    // 캐시된 user가 있어도 서버 검증 필요
    apiGet(API_CONFIG.ENDPOINTS.USER.PROFILE, { retryOnAuthError: true })
      .then((serverUser) => {
        setUser(serverUser); // 서버에서 받은 최신 정보로 업데이트
      })
      .catch(() => {
        setUser(null); // 캐시된 user 정보 제거
        setStatus('guest');
      });
  }, [status]);
};
