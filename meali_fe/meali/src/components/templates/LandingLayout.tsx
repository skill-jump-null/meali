import React from 'react';
import MainHeader from '../organisms/MainHeader';

export interface LandingLayoutProps {
  children: React.ReactNode;
  activeItem?: string;
  className?: string;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({ children, activeItem, className = '' }) => {
  return (
    <div className={`min-h-screen bg-white ${className}`}>
      {/* 상단 메인 헤더 영역 */}
      <MainHeader activeItem={activeItem} />

      {/* 메인 컨텐츠 영역 */}
      <main className="w-full">{children}</main>
    </div>
  );
};

export default LandingLayout;
