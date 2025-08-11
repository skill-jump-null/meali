import React, { useEffect, useState } from 'react';
import { useAuth, useLogout } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import Button from '../atoms/Button';
import LoginModal from './LoginModal';
import logo from '../../asset/logo.png';

export interface MainHeaderProps {
  activeItem?: string;
  className?: string;
}

const MainHeader: React.FC<MainHeaderProps> = ({ activeItem, className = '' }) => {
  const logoutMutation = useLogout();
  const { isAuthenticated, status } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const handleLoginClick = () => {
    setIsLoginModalOpen(true);
  };
  const handleLoginModalClose = () => {
    setIsLoginModalOpen(false);
  };
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className={`w-full bg-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 로고 영역 */}
          <a href="#home" className="flex items-center space-x-3">
            <img src={logo} alt="메아리 로고" className="h-8 w-auto" />
          </a>

          {/* 로그인/로그아웃 버튼 영역 */}
          <div className="flex items-center space-x-4">
            {status === 'loading' || status === 'idle' ? (
              <Button buttonVariant="filled" buttonSize="sm" disabled className="px-6 py-2">
                로딩중...
              </Button>
            ) : isAuthenticated ? (
              <Button
                buttonVariant="default"
                buttonSize="sm"
                onClick={handleLogout}
                className="px-6 py-2"
              >
                로그아웃
              </Button>
            ) : (
              <Button
                buttonVariant="filled"
                buttonSize="sm"
                onClick={handleLoginClick}
                className="px-6 py-2"
              >
                로그인
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 로그인 모달 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={handleLoginModalClose}
        onSuccess={handleLoginModalClose}
      />
    </header>
  );
};

export default MainHeader;
