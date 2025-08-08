import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../api/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'ADMIN' | 'MENTOR' | 'MENTEE';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole = 'ADMIN' }) => {
  const { isAuthenticated, user } = useAuth();

  // 로그인되지 않은 경우 홈으로 리다이렉트
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // 필요한 권한이 없는 경우 홈으로 리다이렉트
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
