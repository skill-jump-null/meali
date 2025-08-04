import React, { useState } from 'react';
import clsx from 'clsx';
import Tab from '../atoms/Tab';
import useAppNavigate from '@/router/hooks';

export type UserRole = 'admin' | 'member';

export interface TopTabGroupProps {
  userRole: UserRole; // 사용자 역할에 따라 탭 구성
  className?: string;
}

const TopTabGroup: React.FC<TopTabGroupProps> = ({ userRole, className }) => {
  // 관리자 탭
  const adminTabs = [
    { id: 'rooms', iconName: 'Bars3Icon' as const, label: '방 목록' },
    { id: 'mentors', iconName: 'UserPlusIcon' as const, label: '멘토 목록' },
    { id: 'mentees', iconName: 'UserIcon' as const, label: '멘티 목록' },
    { id: 'logout', iconName: 'ArrowRightOnRectangleIcon' as const, label: '로그아웃' },
  ];

  // 멤버탭
  const memberTabs = [
    { id: 'notice', iconName: 'BellIcon' as const, label: '공지사항' },
    { id: 'AIproblem', iconName: 'PencilSquareIcon' as const, label: 'AI 문제' },
    { id: 'chat', iconName: 'ChatBubbleBottomCenterTextIcon' as const, label: '채팅' },
    { id: 'studyroom', iconName: 'ComputerDesktopIcon' as const, label: '공부방' },
  ];

  // 사용자 역할에 따라 탭 구성
  const tabs = userRole === 'admin' ? adminTabs : memberTabs;

  // 라우터 네비게이션 훅
  const { goToNotices } = useAppNavigate();
  const [activeTab, setActiveTab] = useState(tabs[0].id); // 초기값: 공지사항
  const handleTabClick = (tabId: string) => {
    // 클릭 시 활성 탭 아이디 변경
    setActiveTab(tabId);

    // 라우터 네비게이션(변경된 아이디에 따라 라우터 이동)
    if (tabId === 'notice') {
      goToNotices();
    }
  };

  return (
    <div className={clsx('w-full', className)}>
      <div className="flex justify-between px-10 pt-4">
        {/* 왼쪽 탭(3개) */}
        <div className="flex gap-2">
          {tabs.slice(0, 3).map((tab) => (
            <Tab
              key={tab.id}
              iconName={tab.iconName}
              tabVariant={activeTab === tab.id ? 'filled' : 'default'}
              onClick={() => handleTabClick(tab.id)}
              className="relative transition-all duration-200"
            >
              {tab.label}
            </Tab>
          ))}
        </div>

        {/* 오른쪽 탭(1개) */}
        {tabs.length > 3 && (
          <div className="flex">
            <Tab
              key={tabs[3].id}
              iconName={tabs[3].iconName}
              tabVariant="special"
              onClick={() => handleTabClick(tabs[3].id)}
              className="relative transition-all duration-200"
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
