import React, { useState } from 'react';
import TopTabGroup, { UserRole } from '../organisms/TopTabGroup';
import SideNavigation from '../organisms/SideNavigation';

export interface RoomLayoutProps {
  userRole: UserRole;
  children: React.ReactNode;
  onTabChange?: (tabId: string) => void;
  className?: string;
}

const RoomLayout: React.FC<RoomLayoutProps> = ({
  userRole,
  children,
  onTabChange,
  className = '',
}) => {
  return (
    <div className={`min-h-screen min-w-[500px] bg-background ${className}`}>
      {/* 상단 TopTabGroup */}
      <div className="relative z-30">
        <TopTabGroup userRole={userRole} onTabChange={onTabChange} />
      </div>

      {/* 메인 레이아웃 영역 */}
      <div className="relative">
        {/* 왼쪽 SideNavigation (고정 위치) */}
        <SideNavigation />

        {/* 메인 컨텐츠 영역 */}
        <div className="pl-0 min-h-[calc(100vh-80px)]">
          <div className="bg-white rounded-xl shadow-lg p-6 mx-4 min-h-[600px]">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default RoomLayout;
