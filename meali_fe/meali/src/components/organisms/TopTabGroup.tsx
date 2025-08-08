import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import Tab from '../atoms/Tab';
import useAppNavigate from '@/router/hooks';
import { useLocation, useParams } from 'react-router-dom';
import { useLogout } from '@/api/auth';

export type UserRole = 'admin' | 'member';

export interface TopTabGroupProps {
  userRole: UserRole; // 사용자 역할에 따라 탭 구성
  className?: string;
  onTabChange?: (tabId: string) => void; // 탭 변경 콜백 (옵션)
}

const TopTabGroup: React.FC<TopTabGroupProps> = ({ userRole, className, onTabChange }) => {
  // 관리자 탭
  const adminTabs = [
    { id: 'rooms', iconName: 'HomeIcon' as const, label: '방 목록' },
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
  const navigate = useAppNavigate();
  const location = useLocation();
  const params = useParams<{ from?: string; roomId?: string }>();

  // 로그아웃 mutation
  const logoutMutation = useLogout();

  // 현재 경로를 기반으로 활성 탭 결정
  const getActiveTabFromPath = (pathname: string): string => {
    if (userRole === 'admin') {
      if (pathname.includes('/admin/rooms')) return 'rooms';
      if (pathname.includes('/admin/mentors')) return 'mentors';
      if (pathname.includes('/admin/mentees')) return 'mentees';
      if (pathname.includes('/admin/signup')) {
        // URL 파라미터에서 from 값 확인
        if (params.from === 'mentors') return 'mentors';
        if (params.from === 'mentees') return 'mentees';
        return 'rooms'; // 기본값
      }
      return adminTabs[0].id; // 기본값
    } else {
      if (pathname.includes('/notice')) return 'notice';
      if (pathname.includes('/ai-problem')) return 'AIproblem';
      if (pathname.includes('/chat')) return 'chat';
      if (pathname.includes('/study')) return 'studyroom';
      return memberTabs[0].id; // 기본값
    }
  };

  const [activeTab, setActiveTab] = useState(getActiveTabFromPath(location.pathname));

  // URL 변경 시 activeTab 업데이트
  useEffect(() => {
    setActiveTab(getActiveTabFromPath(location.pathname));
  }, [location.pathname, userRole]);

  const handleTabClick = (tabId: string) => {
    // 클릭 시 활성 탭 아이디 변경 (즉시 시각적 피드백)
    setActiveTab(tabId);

    // 외부 콜백 호출 (옵션)
    onTabChange?.(tabId);

    // 사용자 역할에 따른 라우터 네비게이션
    switch (tabId) {
      case 'rooms':
        navigate.admin.goToRooms();
        break;
      case 'mentors':
        navigate.admin.goToMentors();
        break;
      case 'mentees':
        navigate.admin.goToMentees();
        break;
      case 'notice':
        navigate.goToNotices();
        break;
      case 'AIproblem':
        console.log('AI 문제 페이지로 이동');
        break;
      case 'chat':
        navigate.goToChat();
        break;
      case 'studyroom':
        // 공부방은 새 창에서 열기
        if (params.roomId) {
          const studyRoomUrl = `/room/${params.roomId}/study`;
          window.open(studyRoomUrl, '_blank', 'noopener,noreferrer');
        } else {
          console.warn('Room ID가 필요합니다.');
        }
        break;
      case 'logout':
        logoutMutation.mutate();
        break;
      default:
        break;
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
