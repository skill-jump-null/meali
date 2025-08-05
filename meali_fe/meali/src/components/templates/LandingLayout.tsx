import React from 'react';
import MainHeader from '../organisms/MainHeader';

export interface LandingLayoutProps {
  children: React.ReactNode;
  onLoginClick?: () => void;
  onLogin?: (email: string, password: string) => void;
  onLogout?: () => void;
  isLoginLoading?: boolean;
  activeItem?: string;
  className?: string;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({
  children,
  onLoginClick,
  onLogin,
  onLogout,
  isLoginLoading,
  activeItem,
  className = '',
}) => {
  return (
    <div className={`min-h-screen bg-white ${className}`}>
      {/* 상단 MainHeader */}
      <MainHeader
        onLoginClick={onLoginClick}
        onLogin={onLogin}
        onLogout={onLogout}
        isLoginLoading={isLoginLoading}
        activeItem={activeItem}
      />

      {/* 메인 컨텐츠 영역 */}
      <main className="w-full">{children}</main>
    </div>
  );
};

export default LandingLayout;
