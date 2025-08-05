import React, { useEffect, useState } from 'react';
import Button from '../atoms/Button';
import LoginModal from './LoginModal';
import logo from '../../asset/logo.png';
import { useAuth } from '../../hooks/useAuth';

export interface MainHeaderProps {
  onLoginClick?: () => void;
  onLogin?: (email: string, password: string) => void;
  onLogout?: () => void;
  isLoginLoading?: boolean;
  activeItem?: string;
  className?: string;
}

const MainHeader: React.FC<MainHeaderProps> = ({
  onLoginClick,
  onLogin,
  onLogout,
  isLoginLoading = false,
  activeItem,
  className = '',
}) => {
  const [currentActiveItem, setCurrentActiveItem] = useState<string>('');
  const navigationItems = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
  ];
  const displayActiveItem = activeItem || currentActiveItem;
  useEffect(() => {
    const updateActiveItem = () => {
      const hash = window.location.hash.slice(1);
      const matchedItem = navigationItems.find((item) => item.href === `#${hash}`);
      if (matchedItem) {
        setCurrentActiveItem(matchedItem.label);
      } else if (hash === '' || hash === 'home') {
        setCurrentActiveItem('Home');
      }
    };

    updateActiveItem();

    window.addEventListener('hashchange', updateActiveItem);

    return () => {
      window.removeEventListener('hashchange', updateActiveItem);
    };
  }, []);

  const { isLoggedIn, user, logout } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const handleLoginModalClose = () => {
    setIsLoginModalOpen(false);
  };
  const handleLoginButtonClick = () => {
    setIsLoginModalOpen(true);
    onLoginClick?.();
  };
  const handleLogin = (email: string, password: string) => {
    onLogin?.(email, password);
    setIsLoginModalOpen(false);
  };
  const handleLogout = () => {
    logout();
    onLogout?.();
  };

  return (
    <header className={`w-full bg-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <a href="#home" className="flex items-center space-x-3">
            <img src={logo} alt="메아리 로고" className="h-8 w-auto" />
          </a>

          {/* Navigation */}
          <nav className="flex items-center space-x-8">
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
          </nav>

          {/* Login/Logout Button */}
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <span className="text-sm text-text-secondary">안녕하세요, {user?.name}님</span>
                <Button
                  buttonVariant="default"
                  buttonSize="sm"
                  onClick={handleLogout}
                  className="px-6 py-2 rounded-lg"
                >
                  로그아웃
                </Button>
              </>
            ) : (
              <Button
                buttonVariant="filled"
                buttonSize="sm"
                onClick={handleLoginButtonClick}
                className="bg-primary hover:bg-primaryDark text-white px-6 py-2 rounded-lg"
              >
                로그인
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={handleLoginModalClose}
        onLogin={handleLogin}
        isLoading={isLoginLoading}
      />
    </header>
  );
};

export default MainHeader;
