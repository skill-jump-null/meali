import router from './router';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthBootstrap } from '@/hooks/useAuthBootstrap';
import { useAuthStore } from '@/store/authStore';

// QueryClient 인스턴스 생성
// NOTE: QueryClientProvider는 main.tsx에서도 감싸고 있으므로 중복 제거 가능.
// 여기서는 훅만 적용. 만약 main.tsx에서 전역 Provider를 유지한다면 App 내부 Provider 제거.

function App() {
  useAuthBootstrap();
  // 간단한 로딩 처리 (필요 시 개선)
  const status = useAuthStore((state) => state.status);

  // 초기 로딩 중이거나 서버 검증 중일 때만 로딩 표시
  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500">Loading...</div>
    );
  }

  return <RouterProvider router={router} />;
}

export default App;
