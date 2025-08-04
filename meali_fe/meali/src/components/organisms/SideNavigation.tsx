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
  const [isCollapsed, setIsCollapsed] = useState(true); // 초기값: 닫힌 상태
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
    <>
      {/* 오버레이 */}
      {!isCollapsed && (
        <div className="fixed inset-0 bg-black bg-opacity-20 z-40 transition-opacity duration-300" />
      )}

      {/* 사이드바 */}
      <div className="fixed left-0 top-0 z-50 flex items-center min-h-screen">
        <div
          className={clsx(
            'bg-white h-[80vh] flex flex-col transition-all duration-300 ease-out rounded-r-xl shadow-lg relative',
            isCollapsed ? 'w-0 overflow-hidden opacity-0' : 'w-72 opacity-100',
            className,
          )}
        >
          {/* 내용물 컨테이너 - 최소 너비 보장 */}
          <div
            className={clsx(
              'flex flex-col h-full transition-all duration-300 ease-out',
              isCollapsed ? 'w-0 opacity-0' : 'w-72 opacity-100',
              isCollapsed && 'pointer-events-none',
            )}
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
                  rightText={menti.school}
                  rightTextVariant="caption"
                  className="w-full"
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

          {/* 토글 버튼 (사이드바 내부 오른쪽 중앙) */}
          <button
            onClick={handleToggle}
            className={clsx(
              'absolute right-0 top-1/2 -translate-y-1/2 w-6 h-20 bg-white rounded-r-lg flex items-center justify-center hover:bg-gray-50 shadow-md transition-all duration-300 ease-out',
              isCollapsed ? 'translate-x-0 opacity-0' : 'translate-x-full opacity-100',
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

        {/* 접힌 상태일 때만 보이는 토글 버튼 */}
        {isCollapsed && (
          <button
            onClick={handleToggle}
            className="w-6 h-20 bg-white rounded-r-lg flex items-center justify-center hover:bg-gray-50 shadow-md ml-0"
            aria-label="사이드바 열기"
          >
            <Icon iconName="ChevronRightIcon" iconSize="sm" className="text-gray-500" />
          </button>
        )}
      </div>
    </>
  );
};

export default SideNavigation;
