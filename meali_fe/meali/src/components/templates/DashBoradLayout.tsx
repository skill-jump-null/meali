import React from 'react';
import clsx from 'clsx';
import ProfileDetailBox from '../molecules/ProfileDetailBox';
import RoomCard from '../molecules/RoomCard';
import TitleBox from '../molecules/TitleBox';
import Text from '../atoms/Text';
import Button from '../atoms/Button';

export interface DashboardLayoutProps {
  // 프로필 정보
  profileData: {
    avatarName?: string;
    avatarSrc?: string;
    nameText: string;
    emailText?: string;
    school?: string;
    grade?: string;
    birthDate?: string;
    gender?: string;
    phoneNumber?: string;
  };

  // 방 목록
  rooms?: Array<{
    id: string;
    roomTitle: string;
    participantInfo: string;
    startDate: string;
    endDate: string;
    disabled?: boolean;
  }>;

  // 액션 핸들러
  onSettingsClick?: () => void;
  onLogoutClick?: () => void;
  onEnterRoom?: (roomId: string) => void;

  className?: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  profileData,
  rooms = [],
  onSettingsClick,
  onLogoutClick,
  onEnterRoom,
  className,
}) => {
  return (
    <div className={clsx('min-h-screen bg-background p-6', className)}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 왼쪽 프로필 영역 */}
          <div className="lg:col-span-3">
            <ProfileDetailBox
              avatarName={profileData.avatarName}
              avatarSrc={profileData.avatarSrc}
              nameText={profileData.nameText}
              emailText={profileData.emailText}
              school={profileData.school}
              grade={profileData.grade}
              birthDate={profileData.birthDate}
              gender={profileData.gender}
              phoneNumber={profileData.phoneNumber}
              onSettingsClick={onSettingsClick}
              onLogoutClick={onLogoutClick}
              className="sticky top-6"
            />
          </div>

          {/* 오른쪽 콘텐츠 영역 */}
          <div className="lg:col-span-9">
            {/* 인사말 영역 */}
            <div className="p-4 pb-0">
              <Text textVariant="heading4">
                <span className="text-primary">{profileData.nameText}</span> 님, 안녕하세요!
              </Text>
            </div>

            {/* 방 목록 영역 */}
            <div className="p-4">
              <TitleBox iconName="HomeIcon" titleText="내 스터디룸" />
              <div className="space-y-6">
                {rooms.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {rooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        roomTitle={room.roomTitle}
                        participantInfo={room.participantInfo}
                        startDate={room.startDate}
                        endDate={room.endDate}
                        disabled={room.disabled}
                        onEnterRoom={() => onEnterRoom?.(room.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-8 text-start shadow-lg">
                    <Text textVariant="body">현재 진행 중인 멘토링이 없습니다.</Text>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
