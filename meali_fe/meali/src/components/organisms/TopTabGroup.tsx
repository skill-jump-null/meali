import React, { useState } from 'react';
import clsx from 'clsx';
import Tab from '../atoms/Tab';

export type UserRole = 'admin' | 'mentor' | 'mentee';

export interface TopTabGroupProps {
  userRole: UserRole;
  className?: string;
  onTabChange?: (tabId: string) => void;
}

const TopTabGroup: React.FC<TopTabGroupProps> = ({ userRole, className, onTabChange }) => {
  // 관리자용 탭 구성
  const adminTabs = [
    { id: 'rooms', iconName: 'Bars3Icon' as const, label: '방 목록' },
    { id: 'mentors', iconName: 'UserPlusIcon' as const, label: '멘토 목록' },
    { id: 'mentees', iconName: 'UserIcon' as const, label: '멘티 목록' },
    { id: 'logout', iconName: 'ArrowRightOnRectangleIcon' as const, label: '로그아웃' },
  ];

  // 멘토멘티용 탭 구성
  const mentorMenteeTabs = [
    { id: 'notice', iconName: 'BellIcon' as const, label: '공지사항' },
    { id: 'AIproblem', iconName: 'PencilSquareIcon' as const, label: 'AI 문제' },
    { id: 'chat', iconName: 'ChatBubbleBottomCenterTextIcon' as const, label: '채팅' },
    { id: 'studyroom', iconName: 'ComputerDesktopIcon' as const, label: '공부방' },
  ];

  // 현재 활성 탭 상태
  const tabs = userRole === 'admin' ? adminTabs : mentorMenteeTabs;
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  return (
    <div className={clsx('w-full', className)}>
      {/* 탭 헤더 */}
      <div className="flex justify-between bg-gray-50 px-6 pt-2">
        {/* 왼쪽 탭들 (처음 3개) */}
        <div className="flex gap-2">
          {tabs.slice(0, 3).map((tab) => (
            <Tab
              key={tab.id}
              iconName={tab.iconName}
              tabVariant={activeTab === tab.id ? 'filled' : 'default'}
              onClick={() => handleTabClick(tab.id)}
              className={clsx(
                'relative transition-all duration-200',
                activeTab === tab.id ? 'z-10' : 'hover:z-5',
              )}
            >
              {tab.label}
            </Tab>
          ))}
        </div>

        {/* 오른쪽 탭 (마지막 1개) */}
        {tabs.length > 3 && (
          <div className="flex">
            <Tab
              key={tabs[3].id}
              iconName={tabs[3].iconName}
              tabVariant="special"
              onClick={() => handleTabClick(tabs[3].id)}
              className={clsx(
                'relative transition-all duration-200',
                activeTab === tabs[3].id ? 'z-10' : 'hover:z-5',
              )}
            >
              {tabs[3].label}
            </Tab>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopTabGroup;
