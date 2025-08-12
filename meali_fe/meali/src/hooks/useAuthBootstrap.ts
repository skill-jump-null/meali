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
    // idle 상태이거나 캐시된 user가 있지만 loading 상태인 경우에만 검증 시작
    if (status !== 'idle' && status !== 'loading') return;

    setStatus('loading');

    // 캐시된 user가 있어도 서버 검증 필요
    apiGet(API_CONFIG.ENDPOINTS.USER.PROFILE, { retryOnAuthError: true })
      .then((serverResponse) => {
        // 서버 응답에서 user 객체 추출
        const serverUser = serverResponse?.user || serverResponse;
        setUser(serverUser); // 서버에서 받은 최신 정보로 업데이트
      })
      .catch((error) => {
        console.warn('Auth bootstrap failed:', error);
        // 캐시된 user가 있었다면 일시적으로 유지하고 guest 상태로 변경
        // 완전히 제거하지 않고 사용자가 다시 로그인할 기회를 제공
        if (user) {
          setStatus('guest'); // user는 유지하되 guest 상태로
        } else {
          setUser(null); // 캐시된 user도 없으면 완전 제거
          setStatus('guest');
        }
      });
  }, [status, user?.userId]); // user.userId 의존성 추가로 사용자 변경 시에도 재검증
};
