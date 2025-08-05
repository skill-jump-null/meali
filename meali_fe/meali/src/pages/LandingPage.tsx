import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LandingLayout from '../components/templates/LandingLayout';
import { useLogin } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

// QueryClient 인스턴스 생성
const queryClient = new QueryClient();

const LandingPageContent: React.FC = () => {
  const { login } = useAuth();
  const loginMutation = useLogin();

  const handleLogin = async (email: string, password: string) => {
    try {
      const result = await loginMutation.mutateAsync({ email, password });
      login(result.data.user);
      alert('로그인에 성공했습니다!');
    } catch (error: any) {
      alert(error.message || '로그인에 실패했습니다.');
    }
  };

  const handleLoginClick = () => {
    console.log('로그인 버튼 클릭됨');
  };

  const handleLogout = () => {
    console.log('로그아웃됨');
  };

  return (
    <LandingLayout
      onLogin={handleLogin}
      onLoginClick={handleLoginClick}
      onLogout={handleLogout}
      isLoginLoading={loginMutation.isPending}
    >
      <div>Home</div>
      <div>About</div>
      <div>Features</div>
    </LandingLayout>
  );
};

const LandingPage: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <LandingPageContent />
    </QueryClientProvider>
  );
};

export default LandingPage;
