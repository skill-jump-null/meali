import React, { useState } from 'react';
import clsx from 'clsx';
import IconButton from '../molecules/IconButton';
import ProfileBox from '../molecules/ProfileBox';
import Icon from '../atoms/Icon';
import logoImage from '../../asset/logo.png';

export interface SideNavigationProps {
  className?: string;
}

const SideNavigation: React.FC<SideNavigationProps> = ({ className }) => {
  // 사이드 네비 열림/닫힘 상태 관리
  const [isCollapsed, setIsCollapsed] = useState(false);
  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  // 멘티(방 목록) mock 데이터
  const mentees = [
    { name: '주홍대', school: '강남중', role: '멘티' },
    { name: '이규민', school: '설봉중', role: '멘티' },
    { name: '이강현', school: '효정중', role: '멘티' },
  ];

  return (
    <div className="fixed left-0 top-0 z-50 flex items-center min-h-screen">
      {/* 사이드바 */}
      <div
        className={clsx(
          'bg-white h-[80vh] flex flex-col transition-all duration-300 ease-out rounded-r-2xl shadow-lg',
          isCollapsed ? 'w-0 overflow-hidden opacity-0' : 'w-72 opacity-100',
          className,
        )}
      >
        {/* 내용물 컨테이너 - 최소 너비 보장 */}
        <div
          className={clsx('min-w-72 flex flex-col h-full', isCollapsed && 'pointer-events-none')}
        >
          {/* 헤더: 로고 */}
          <div className="p-6 flex justify-center">
            <img src={logoImage} alt="메아리 로고" className="w-28 h-12" />
          </div>

          {/* 메인 메뉴 */}
          <div className="flex-1 p-4 space-y-2 overflow-y-auto">
            {mentees.map((menti, index) => (
              <IconButton
                key={index}
                iconName="UserIcon"
                buttonVariant="default"
                buttonJustify="start"
                buttonSize="md"
                className="w-full"
                textVariant="body"
                rightTextVariant="caption"
                rightText={menti.school}
              >
                {menti.name}
              </IconButton>
            ))}
          </div>

          {/* 하단 메뉴 */}
          <div className="px-4 py-3 space-y-2 border-t border-gray">
            <IconButton
              iconName="Cog6ToothIcon"
              buttonVariant="ghost"
              buttonJustify="start"
              buttonSize="sm"
              className="w-full"
              textVariant="body"
            >
              설정
            </IconButton>

            <IconButton
              iconName="ArrowRightOnRectangleIcon"
              buttonVariant="ghost"
              buttonJustify="start"
              buttonSize="sm"
              className="w-full"
              textVariant="body"
            >
              로그아웃
            </IconButton>
          </div>

          {/* 프로필 섹션 */}
          <div className="p-6 border-t border-gray">
            <ProfileBox avatarName="박은우" nameText="박은우" emailText="hellopark@gmail.com" />
          </div>
        </div>
      </div>

      {/* 토글 버튼 (사이드바 오른쪽 중앙) */}
      <button
        onClick={handleToggle}
        className={clsx(
          'absolute top-1/2 -translate-y-1/2 w-6 h-20 bg-white rounded-r-lg flex items-center justify-center hover:bg-gray-50 transition-all duration-300 ease-out shadow-md',
          isCollapsed ? 'left-0' : 'left-72',
        )}
        aria-label={isCollapsed ? '사이드바 열기' : '사이드바 닫기'}
      >
        <Icon
          iconName={isCollapsed ? 'ChevronRightIcon' : 'ChevronLeftIcon'}
          iconSize="sm"
          className="text-gray-500"
        />
      </button>
    </div>
  );
};

export default SideNavigation;
