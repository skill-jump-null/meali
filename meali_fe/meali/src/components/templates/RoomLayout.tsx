import React from 'react';
import SideNavigation from '../organisms/SideNavigation';
import TopTabGroup, { UserRole } from '../organisms/TopTabGroup';

export interface RoomLayoutProps {
  userRole: UserRole;
  children: React.ReactNode;
  className?: string;
  showTopTabs?: boolean; // optional: hide top tabs on certain pages
}

const RoomLayout: React.FC<RoomLayoutProps> = ({
  userRole,
  children,
  className = '',
  showTopTabs = true,
}) => {
  return (
    <div className={`min-h-screen min-w-[530px] bg-background ${className}`}>
      {/* 상단 탭 영역 */}
      {showTopTabs && (
        <div className="relative z-10">
          <TopTabGroup userRole={userRole} />
        </div>
      )}

      {/* 메인 영역 */}
      <div className="relative">
        {/* 왼쪽 SideNavigation */}
        <SideNavigation />

        {/* 메인 컨텐츠 영역 */}
        <div className="min-h-[calc(100vh-80px)]">
          <div className="bg-white rounded-xl shadow-lg p-6 mx-4 min-h-[670px]">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default RoomLayout;
