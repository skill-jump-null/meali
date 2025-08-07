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
  //   const [currentActiveItem, setCurrentActiveItem] = useState<string>('');
  //   const navigationItems = [
  //     { label: 'Home', href: '#home' },
  //     { label: 'About', href: '#about' },
  //     { label: 'Features', href: '#features' },
  //   ];
  //   const displayActiveItem = activeItem || currentActiveItem;
  //   useEffect(() => {
  //     const updateActiveItem = () => {
  //       const hash = window.location.hash.slice(1);
  //       const matchedItem = navigationItems.find((item) => item.href === `#${hash}`);
  //       if (matchedItem) {
  //         setCurrentActiveItem(matchedItem.label);
  //       } else if (hash === '' || hash === 'home') {
  //         setCurrentActiveItem('Home');
  //       }
  //     };

  //     updateActiveItem();

  //     window.addEventListener('hashchange', updateActiveItem);

  //     return () => {
  //       window.removeEventListener('hashchange', updateActiveItem);
  //     };
  //   }, []);

  const logoutMutation = useLogout();
  const { isAuthenticated } = useAuth();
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

          {/* 네비게이션 영역 */}
          {/* <nav className="flex items-center space-x-8">
            {navigationItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`transition-colors duration-200 font-medium ${
                  displayActiveItem === item.label
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav> */}

          {/* 로그인/로그아웃 버튼 영역 */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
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
