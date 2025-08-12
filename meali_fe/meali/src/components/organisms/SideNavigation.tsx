import React, { useState } from 'react';
import clsx from 'clsx';
import { useRooms } from '../../api/room';
import { useLogout } from '../../api/auth';
import { useProfile } from '../../api/user';
import { useAppNavigate, useRoomParams } from '../../router/hooks';
import { useDateFormat } from '../../hooks/useDateFormat';
import Icon from '../atoms/Icon';
import Text from '../atoms/Text';
import IconButton from '../molecules/IconButton';
import ProfileBox from '../molecules/ProfileBox';
import logoImage from '../../asset/logo.png';

export interface SideNavigationProps {
  className?: string;
}

const SideNavigation: React.FC<SideNavigationProps> = ({ className }) => {
  // 사이드 네비 열림/닫힘 상태 관리
  const [isCollapsed, setIsCollapsed] = useState(true); // 초기값: 닫힌 상태
  const { data: roomsData, isLoading: roomsLoading } = useRooms();
  const { data: profileData, isLoading: profileLoading } = useProfile();
  const { roomId: currentRoomId } = useRoomParams(); // 현재 방 ID 가져오기
  const logoutMutation = useLogout();
  const { goToRoom, goToMyPage } = useAppNavigate();
  const { formatToKoreanDate } = useDateFormat();

  // 사이드바 토글 핸들러
  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  // 로그아웃 핸들러
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // 설정 핸들러
  const handleSettings = () => {
    goToMyPage();
  };

  // 방 클릭 핸들러
  const handleRoomClick = (roomId: string) => {
    goToRoom(roomId);
  };

  // 학교 이름 축약 함수
  const abbreviateSchool = (schoolName: string): string => {
    if (schoolName.endsWith('초등학교')) {
      return schoolName.replace('초등학교', '초');
    }
    if (schoolName.endsWith('중학교')) {
      return schoolName.replace('중학교', '중');
    }
    if (schoolName.endsWith('고등학교')) {
      return schoolName.replace('고등학교', '고');
    }
    // 다른 형태의 학교는 그대로 반환
    return schoolName;
  };

  // 방 목록 데이터 변환
  const rooms =
    roomsData?.data?.map((room) => {
      // 멘토인지 멘티인지에 따라 표시 정보 결정
      let displayName = '';
      let displayInfo = '';

      // 현재 사용자가 멘티인 경우 (멘토 정보 표시)
      if (room.mentor) {
        displayName = room.mentor.name;
        displayInfo = `${room.participantCount}명`;
      }
      // 현재 사용자가 멘토인 경우 (멘티 정보 표시)
      else if (room.mentees && room.mentees.length > 0) {
        if (room.mentees.length === 1) {
          displayName = room.mentees[0].name;
          displayInfo = `${abbreviateSchool(room.mentees[0].school)} ${room.mentees[0].grade}`;
        } else {
          displayName = room.mentees[0].name;
          displayInfo = abbreviateSchool(room.mentees[0].school);
        }
      }

      return {
        id: room.roomId,
        name: displayName,
        info: displayInfo,
        startDate: formatToKoreanDate(room.createdAt),
        endDate: formatToKoreanDate(room.expiredAt),
        menteeCount: room.mentees?.length || 0, // 멘티 수 추가
      };
    }) || [];

  // 프로필 데이터
  const profile = profileData?.data?.user;
  const profileInfo = profile
    ? {
        avatarSrc: profile.profileImage || undefined,
        avatarName: profile.name,
        nameText: profile.name,
        emailText: profile.email,
      }
    : {
        avatarName: '로딩중',
        nameText: '로딩중...',
        emailText: '로딩중...',
      };

  return (
    <>
      {/* 오버레이 */}
      {!isCollapsed && (
        <div className="fixed inset-0 bg-black bg-opacity-20 z-30 transition-opacity duration-300" />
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
              <img src={logoImage} alt="메아리 로고" className="w-24 h-12" />
            </div>

            {/* 메인 메뉴 - 방 목록 */}
            <div className="flex-1 p-4 space-y-2 overflow-y-auto">
              {roomsLoading ? (
                <div className="text-center text-gray-500 py-4">방 목록 로딩중...</div>
              ) : (
                rooms.map((room) => {
                  const isCurrentRoom = room.id === currentRoomId;
                  return (
                    <IconButton
                      key={room.id}
                      iconName="UserIcon"
                      buttonVariant={isCurrentRoom ? 'filled' : 'default'}
                      buttonJustify="start"
                      buttonSize="md"
                      rightText={room.info}
                      rightTextVariant="caption"
                      className="w-full"
                      onClick={() => handleRoomClick(room.id)}
                    >
                      {room.menteeCount > 1 ? (
                        <Text>
                          {room.name}
                          <Text
                            textVariant="caption"
                            className={clsx('ml-1', {
                              'text-white': isCurrentRoom,
                              'text-text-primary': !isCurrentRoom,
                            })}
                          >
                            외 {room.menteeCount - 1}명
                          </Text>
                        </Text>
                      ) : (
                        room.name
                      )}
                    </IconButton>
                  );
                })
              )}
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
                onClick={handleSettings}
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
                onClick={handleLogout}
              >
                로그아웃
              </IconButton>
            </div>

            {/* 프로필 섹션 */}
            <div className="p-6 border-t border-gray">
              {profileLoading ? (
                <div className="text-center text-gray-500">프로필 로딩중...</div>
              ) : (
                <ProfileBox
                  avatarSrc={profileInfo.avatarSrc}
                  avatarName={profileInfo.avatarName}
                  nameText={profileInfo.nameText}
                  emailText={profileInfo.emailText}
                />
              )}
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
